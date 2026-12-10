import { useEffect, useState } from "react";
import { Button, Descriptions, Spin, Typography } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import curl from "$doublecoreCurl";
import MarkdownView from "../../widgets/markdown-view";
import RunSteps from "../../widgets/run-steps";
import "./index.less";

function formatTime(value) {
  const time = Number(value);
  if (!Number.isFinite(time) || time <= 0) {
    return "";
  }
  return new Date(time).toLocaleString();
}

export default function TraceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [run, setRun] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setRun(null);
    curl({
      method: "get",
      url: `/api/ai/trace/${id}`,
    }).then((res) => {
      if (cancelled) {
        return;
      }
      setLoading(false);
      if (!res?.success) {
        setError(res?.message || "轨迹加载失败");
        return;
      }
      const data = res.data?.run && !res.data?.runId ? res.data.run : res.data;
      setRun(data || null);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="trace-page">
      <Button
        type="link"
        style={{ paddingLeft: 0 }}
        onClick={() => navigate("/seek")}
      >
        返回 doubleSeek
      </Button>
      <Typography.Title level={4}>步骤流程</Typography.Title>
      <Typography.Paragraph type="secondary">运行 {id}</Typography.Paragraph>
      {loading ? <Spin /> : null}
      {!loading && error ? (
        <Typography.Text type="danger">{error}</Typography.Text>
      ) : null}
      {!loading && !error && run ? (
        <>
          <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
            <Descriptions.Item label="问题">
              {run.input || ""}
            </Descriptions.Item>
            <Descriptions.Item label="回答">
              <MarkdownView text={run.output || ""} />
            </Descriptions.Item>
            <Descriptions.Item label="Agent">
              {run.agentName || ""}
            </Descriptions.Item>
            <Descriptions.Item label="会话">
              {run.threadId || ""}
            </Descriptions.Item>
            <Descriptions.Item label="时间">
              {formatTime(run.createdAt)}
            </Descriptions.Item>
          </Descriptions>
          <RunSteps steps={run.steps || []} />
        </>
      ) : null}
    </div>
  );
}
