import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, Collapse, Input, Typography } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import { MarkdownView, RunSteps } from "../../widgets";
import curl from "$doublecoreCurl";
import streamRequest from "../../common/stream";
import "./index.less";

const THREAD_KEY = "doubleSeek.threadId";
const MESSAGE_KEY = "doubleSeek.messages";
const AGENT_NAME = "project-assistant";

function readStorage(key) {
  try {
    return sessionStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value === undefined || value === null || value === "") {
      sessionStorage.removeItem(key);
      return;
    }
    sessionStorage.setItem(key, value);
  } catch (error) {
    // sessionStorage 不可用时只保留当前页面状态
  }
}

function loadMessages() {
  const raw = readStorage(MESSAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => !item.pending) : [];
  } catch (error) {
    return [];
  }
}

function readRun(data) {
  if (!data) {
    return { output: "", steps: [], runId: "", threadId: "" };
  }
  if (typeof data === "string") {
    return { output: data, steps: [], runId: "", threadId: "" };
  }
  if (typeof data.output === "string" || Array.isArray(data.steps)) {
    return {
      output: typeof data.output === "string" ? data.output : "",
      steps: Array.isArray(data.steps) ? data.steps : [],
      runId: data.runId || "",
      threadId: data.threadId || "",
    };
  }
  const charKeys = Object.keys(data)
    .filter((key) => /^\d+$/.test(key))
    .sort((left, right) => Number(left) - Number(right));
  if (charKeys.length) {
    return {
      output: charKeys.map((key) => data[key]).join(""),
      steps: [],
      runId: data.runId || "",
      threadId: data.threadId || "",
    };
  }
  return {
    output: "",
    steps: [],
    runId: data.runId || "",
    threadId: data.threadId || "",
  };
}

export default function Seek() {
  const navigate = useNavigate();
  const { threadId: routeThreadId } = useParams();
  const threadRef = useRef(null);
  const sendingRef = useRef(false);
  const [messages, setMessages] = useState(loadMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const fetchCheckpoint = async () => {
    setSending(true);
    try {
      const res = await curl({
        method: "get",
        url: `/api/ai/checkpoint/${routeThreadId}`,
      });
      setMessages(res?.data?.messages || []);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (routeThreadId) {
      fetchCheckpoint();
      writeStorage(THREAD_KEY, routeThreadId);
    }
  }, [routeThreadId]);

  useEffect(() => {
    //在一轮对话结束后再去存sessionStorage，避免在对话过程中频繁写入
    !sending &&
      writeStorage(
        MESSAGE_KEY,
        JSON.stringify(messages.filter((item) => !item.pending)),
      );
  }, [sending]);

  useLayoutEffect(() => {
    const node = threadRef.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages]);

  const resetConversation = () => {
    writeStorage(THREAD_KEY, "");
    writeStorage(MESSAGE_KEY, "");
    setMessages([]);
    setDraft("");
    navigate(`/seek`);
  };

  const send = async () => {
    const input = draft.trim();
    if (!input || sendingRef.current) {
      return;
    }
    sendingRef.current = true;
    const threadId = readStorage(THREAD_KEY);
    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input,
    };
    const pendingId = `assistant-${Date.now()}`;
    setDraft("");
    setSending(true);
    setMessages((current) =>
      current.concat(userMessage, {
        id: pendingId,
        role: "assistant",
        content: "",
        pending: true,
      }),
    );

    const res = await streamRequest({
      url: "/api/ai/agent/run/stream",
      data: {
        input,
        agentName: AGENT_NAME,
        ...(threadId ? { threadId } : {}),
      },
      onEvent({ event, data }) {
        if (event === "delta" && data && data.delta) {
          setMessages((current) =>
            current.map((item) =>
              item.id === pendingId
                ? { ...item, content: `${item.content || ""}${data.delta}` }
                : item,
            ),
          );
        }
      },
    });
    sendingRef.current = false;
    setSending(false);

    const run = readRun(res?.data);
    if (run.threadId) {
      writeStorage(THREAD_KEY, run.threadId);
    }
    setMessages((current) =>
      current.map((item) => {
        if (item.id !== pendingId) {
          return item;
        }
        return {
          ...item,
          pending: false,
          content: run.output || item.content || res?.message || "没有返回回答",
          steps: run.steps,
          runId: run.runId,
        };
      }),
    );
  };

  return (
    <div className="seek-page">
      <div className="seek-toolbar">
        <div>
          <Typography.Title level={4} style={{ margin: 0 }}>
            doubleSeek
          </Typography.Title>
          <Typography.Text type="secondary">
            提问后会展示这次回答的步骤，并沿用同一个会话
          </Typography.Text>
        </div>
        <Button
          shape="round"
          icon={<PlusOutlined />}
          onClick={resetConversation}
          disabled={sending}
          type="primary"
          size="large"
        >
          新对话
        </Button>
      </div>
      <div className="seek-thread" ref={threadRef}>
        {messages.length === 0 ? (
          <Typography.Text type="secondary">
            输入一个问题，例如查询人员或私有知识库中的内容。
          </Typography.Text>
        ) : null}
        {messages.map((item, msgIndex) => {
          const isLatest = msgIndex === messages.length - 1;
          if (item.role === "user") {
            return (
              <div className="seek-row seek-row-user" key={msgIndex}>
                <div className="seek-bubble seek-bubble-user">
                  {item.content}
                </div>
              </div>
            );
          }
          return (
            <div className="seek-row" key={msgIndex}>
              <div className="seek-bubble seek-bubble-assistant">
                {item.pending && !item.content ? (
                  <Typography.Text type="secondary">
                    正在生成步骤和回答…
                  </Typography.Text>
                ) : (
                  <>
                    {item.steps?.length ? (
                      <Collapse
                        size="small"
                        defaultActiveKey={isLatest ? ["steps"] : []}
                        items={[
                          {
                            key: "steps",
                            label: `步骤流程 · 总共${item.steps.length} 步`,
                            children: <RunSteps steps={item.steps} />,
                          },
                        ]}
                      />
                    ) : null}
                    <div className="seek-answer">
                      <MarkdownView text={item.content} />
                    </div>
                    {item.runId ? (
                      <Button
                        type="link"
                        style={{ paddingLeft: 0 }}
                        onClick={() => navigate(`/trace/${item.runId}`)}
                      >
                        查看步骤流程
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="seek-composer">
        <Input.TextArea
          value={draft}
          autoSize={{ minRows: 2, maxRows: 6 }}
          placeholder="输入问题，Enter 发送，Shift + Enter 换行"
          disabled={sending}
          onChange={(event) => setDraft(event.target.value)}
          onPressEnter={(event) => {
            if (!event.shiftKey) {
              event.preventDefault();
              send();
            }
          }}
        />
        <Button type="primary" loading={sending} onClick={send}>
          发送
        </Button>
      </div>
    </div>
  );
}
