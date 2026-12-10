import { message } from "antd";

/**
 * 读取 /api/ai/agent/run/stream 这类 SSE。
 * 每个事件是 `event: <name>` 加 `data: <json>`。
 */
export default function streamRequest({
  url,
  method = "post",
  headers = {},
  data,
  onEvent,
  signal,
  timeout = 180000,
  errorMessage = "网络异常",
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const abortFromCaller = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", abortFromCaller);
    }
  }

  return fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream, application/json",
      ...headers,
    },
    credentials: "include",
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: controller.signal,
  })
    .then(async (response) => {
      if (response.status === 401) {
        message.error("登陆失效，请重新登陆");
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
        return { success: false, code: 401, message: "登陆失效，请重新登陆" };
      }

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json") || !response.body) {
        const json = await response.json().catch(() => ({}));
        if (!json.success) {
          message.error(json.message || errorMessage);
        }
        return json;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let doneData = null;
      let failedMessage = "";

      const consumeBlock = (block) => {
        const lines = block.split("\n");
        let eventName = "message";
        const dataLines = [];
        lines.forEach((line) => {
          if (line.startsWith("event:")) {
            eventName = line.slice(6).trim();
            return;
          }
          if (line.startsWith("data:")) {
            dataLines.push(line.slice(5).trim());
          }
        });
        if (!dataLines.length) {
          return;
        }
        const raw = dataLines.join("\n");
        if (!raw || raw === "[DONE]") {
          return;
        }
        let payload = raw;
        try {
          payload = JSON.parse(raw);
        } catch (error) {
          payload = raw;
        }
        if (eventName === "done") {
          doneData = payload;
        }
        if (eventName === "error") {
          failedMessage =
            (payload && payload.message) || errorMessage;
          message.error(failedMessage);
        }
        if (typeof onEvent === "function") {
          onEvent({ event: eventName, data: payload });
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        buffer = buffer.replace(/\r\n/g, "\n");
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() || "";
        blocks.forEach(consumeBlock);
      }
      buffer += decoder.decode();
      buffer = buffer.replace(/\r\n/g, "\n");
      if (buffer.trim()) {
        consumeBlock(buffer);
      }

      if (failedMessage) {
        return { success: false, message: failedMessage, data: doneData };
      }
      return { success: response.ok, data: doneData };
    })
    .catch((error) => {
      if (error?.name === "AbortError") {
        return { success: false, code: 504, message: "Request Timeout" };
      }
      message.error(error?.message || errorMessage);
      return { success: false, message: error?.message || errorMessage };
    })
    .finally(() => {
      clearTimeout(timer);
      if (signal) {
        signal.removeEventListener("abort", abortFromCaller);
      }
    });
}
