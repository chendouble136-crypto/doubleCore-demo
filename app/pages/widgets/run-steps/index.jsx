import { Button, Tag, Timeline, Typography } from "antd";
import { useNavigate } from "react-router-dom";
import MarkdownView from "../markdown-view";

const TYPE_META = {
  plan: { label: "规划", color: "blue" },
  skill: { label: "技能", color: "purple" },
  tool: { label: "工具", color: "geekblue" },
  observe: { label: "观察", color: "cyan" },
  final: { label: "回答", color: "green" },
  guardrail: { label: "拦截", color: "red" },
  delegation: { label: "委派", color: "gold" },
};

function formatValue(value) {
  if (value === undefined || value === null || value === "") {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch (error) {
    return String(value);
  }
}

function stepDetail(step) {
  const blocks = [];
  const args = step?.action?.args ?? step?.args;
  if (args !== undefined) {
    blocks.push({ label: "参数", value: formatValue(args) });
  }
  if (step?.result !== undefined) {
    blocks.push({ label: "结果", value: formatValue(step.result) });
  }
  if (step?.observation) {
    blocks.push({ label: "观察", value: formatValue(step.observation) });
  }
  if (step?.output) {
    blocks.push({ label: "输出", value: formatValue(step.output) });
  }
  if (step?.reason) {
    blocks.push({ label: "原因", value: formatValue(step.reason) });
  }
  if (step?.error) {
    blocks.push({ label: "错误", value: formatValue(step.error) });
  }
  return blocks;
}

export default function RunSteps({ steps }) {
  const navigate = useNavigate();
  const items = (steps || []).map((step, index) => {
    const meta = TYPE_META[step?.type] || {
      label: step?.type || "步骤",
      color: "default",
    };
    const name = step?.name || step?.action?.name;
    const details = stepDetail(step);
    return {
      color: step?.error || step?.type === "guardrail" ? "red" : "blue",
      children: (
        <div className="run-step">
          <div className="run-step-title">
            <Tag color={meta.color}>{meta.label}</Tag>
            {name ? <Typography.Text strong>{name}</Typography.Text> : null}
            {Number.isFinite(step?.iteration) ? (
              <Typography.Text type="secondary">
                第 {step.iteration + 1} 轮
              </Typography.Text>
            ) : null}
            {step?.childRunId ? (
              <Button
                type="link"
                style={{ paddingLeft: 0 }}
                onClick={() => navigate(`/trace/${step.childRunId}`)}
              >
                查看步骤流程
              </Button>
            ) : null}
          </div>
          {details.map((item) => (
            <div key={`${index}-${item.label}`} className="run-step-block">
              <Typography.Text type="secondary">{item.label}</Typography.Text>
              {item.label === "输出" ? (
                <MarkdownView text={item.value} />
              ) : (
                <pre>{item.value}</pre>
              )}
            </div>
          ))}
        </div>
      ),
    };
  });

  if (!items.length) {
    return (
      <Typography.Text type="secondary">这次回答没有记录步骤</Typography.Text>
    );
  }

  return <Timeline items={items} />;
}
