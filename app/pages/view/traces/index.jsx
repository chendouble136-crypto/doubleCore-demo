import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Form,
  Input,
  Popconfirm,
  Space,
  Table,
  Typography,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import curl from "$doublecoreCurl";

function includesText(source, keyword) {
  const text = String(keyword || "")
    .trim()
    .toLowerCase();
  if (!text) {
    return true;
  }
  return String(source ?? "")
    .toLowerCase()
    .includes(text);
}

export default function Traces() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState([]);
  const [filters, setFilters] = useState({ runId: "", input: "" });

  const fetchList = useCallback(() => {
    setLoading(true);
    return curl({
      method: "get",
      url: "/api/ai/trace/list",
    }).then((res) => {
      setLoading(false);
      if (!res?.success) {
        return;
      }
      setList(Array.isArray(res.data) ? res.data : []);
    });
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const rows = useMemo(
    () =>
      list.filter(
        (item) =>
          includesText(item.runId, filters.runId) &&
          includesText(item.input, filters.input),
      ),
    [list, filters],
  );

  const onDelete = async (record) => {
    const res = await curl({
      method: "delete",
      url: `/api/ai/trace/${record.runId}`,
    });
    if (!res?.success) {
      return;
    }
    message.success("已删除");
    fetchList();
  };

  const columns = [
    {
      title: "运行 ID",
      dataIndex: "runId",
      width: 320,
    },
    {
      title: "问题",
      dataIndex: "input",
      width: 240,
      ellipsis: true,
    },
    {
      title: "步骤",
      dataIndex: "steps",
      width: 420,
      render: (steps) => {
        const text = JSON.stringify(steps ?? []);
        return (
          <Typography.Paragraph
            ellipsis={{ rows: 2, tooltip: text }}
            style={{ marginBottom: 0 }}
          >
            {text}
          </Typography.Paragraph>
        );
      },
    },
    {
      title: "操作",
      width: 160,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            style={{ paddingLeft: 0 }}
            onClick={() => navigate(`/trace/${record.runId}`)}
          >
            详情
          </Button>
          <Popconfirm
            title="确认删除这条轨迹？"
            okText="删除"
            cancelText="取消"
            onConfirm={() => onDelete(record)}
          >
            <Button type="link" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Form
        form={form}
        layout="inline"
        onFinish={(values) =>
          setFilters({
            runId: values.runId || "",
            input: values.input || "",
          })
        }
      >
        <Form.Item name="runId" label="runId">
          <Input allowClear placeholder="runId" />
        </Form.Item>
        <Form.Item name="input" label="问题">
          <Input allowClear placeholder="问题" />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
            <Button
              onClick={() => {
                form.resetFields();
                setFilters({ runId: "", input: "" });
              }}
            >
              重置
            </Button>
          </Space>
        </Form.Item>
      </Form>
      <Table
        rowKey="runId"
        loading={loading}
        columns={columns}
        dataSource={rows}
        scroll={{ x: 1160 }}
        pagination={{
          showSizeChanger: true,
          showTotal: (count) => `共 ${count} 条`,
        }}
      />
    </Space>
  );
}
