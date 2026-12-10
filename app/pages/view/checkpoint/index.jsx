import { useEffect, useMemo, useState } from "react";
import { Button, Form, Input, Space, Table, Typography } from "antd";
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

export default function Checkpoint() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState([]);
  const [filters, setFilters] = useState({ threadId: "", name: "" });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    curl({
      method: "get",
      url: "/api/ai/checkpoint/list",
    }).then((res) => {
      if (cancelled) {
        return;
      }
      setLoading(false);
      if (!res?.success) {
        return;
      }
      setList(Array.isArray(res.data) ? res.data : []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const rows = useMemo(
    () =>
      list.filter(
        (item) =>
          includesText(item.threadId, filters.threadId) &&
          includesText(item.name, filters.name),
      ),
    [list, filters],
  );

  const columns = [
    {
      title: "会话id",
      dataIndex: "threadId",
      width: 320,
    },
    {
      title: "标题",
      dataIndex: "name",
      width: 220,
      ellipsis: true,
    },
    {
      title: "消息列表",
      dataIndex: "messages",
      width: 420,
      render: (messages) => {
        const text = JSON.stringify(messages ?? []);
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
      width: 120,
      render: (_, record) => (
        <Button
          type="link"
          style={{ paddingLeft: 0 }}
          onClick={() => navigate(`/seek/${record.threadId}`)}
        >
          进入会话
        </Button>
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
            threadId: values.threadId || "",
            name: values.name || "",
          })
        }
      >
        <Form.Item name="threadId" label="threadId">
          <Input allowClear placeholder="threadId" />
        </Form.Item>
        <Form.Item name="name" label="name">
          <Input allowClear placeholder="name" />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
            <Button
              onClick={() => {
                form.resetFields();
                setFilters({ threadId: "", name: "" });
              }}
            >
              重置
            </Button>
          </Space>
        </Form.Item>
      </Form>
      <Table
        rowKey="threadId"
        loading={loading}
        columns={columns}
        dataSource={rows}
        scroll={{ x: 1100 }}
        pagination={{
          showSizeChanger: true,
          showTotal: (count) => `共 ${count} 条`,
        }}
      />
    </Space>
  );
}
