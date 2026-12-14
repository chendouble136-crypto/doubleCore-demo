import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Form,
  Input,
  Popconfirm,
  Space,
  Table,
  Typography,
  Upload,
  message,
} from "antd";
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

export default function Knowledge() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [filters, setFilters] = useState({ docId: "", source: "" });

  const fetchList = useCallback(() => {
    setLoading(true);
    return curl({
      method: "get",
      url: "/api/ai/rag/documents",
    }).then((res) => {
      setLoading(false);
      if (res?.success) {
        setDocuments(res.data?.documents || []);
      }
    });
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const filtered = useMemo(
    () =>
      documents.filter(
        (item) =>
          includesText(item.docId, filters.docId) &&
          includesText(item.source, filters.source),
      ),
    [documents, filters],
  );

  const uploadFile = async (file) => {
    const body = new FormData();
    body.append("file", file);
    setUploading(true);
    const res = await curl({
      method: "post",
      url: "/api/ai/rag/documents",
      data: body,
      timeout: 120000,
      errorMessage: "上传失败",
    });
    setUploading(false);
    if (!res?.success) {
      return;
    }
    message.success(
      res.data?.skipped
        ? "文档内容没变，已跳过嵌入"
        : `已写入 ${res.data?.chunks ?? 0} 个片段`,
    );
    fetchList();
  };

  const deleteDocument = async (docId) => {
    const res = await curl({
      method: "delete",
      url: `/api/ai/rag/documents/${encodeURIComponent(docId)}`,
      errorMessage: "删除文档失败",
    });
    if (!res?.success) {
      return;
    }
    message.success("文档已删除");
    fetchList();
  };

  const deleteChunk = async (id) => {
    const res = await curl({
      method: "delete",
      url: `/api/ai/rag/chunks/${encodeURIComponent(id)}`,
      errorMessage: "删除片段失败",
    });
    if (!res?.success) {
      return;
    }
    message.success("片段已删除");
    fetchList();
  };

  const columns = [
    {
      title: "文档 ID",
      dataIndex: "docId",
      width: 220,
    },
    {
      title: "来源",
      dataIndex: "source",
      width: 220,
    },
    {
      title: "部门",
      dataIndex: "department",
      width: 120,
    },
    {
      title: "片段数",
      dataIndex: "chunkCount",
      width: 100,
    },
    {
      title: "操作",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Popconfirm
          title="删除这份文档？"
          description="文档下的全部分片会一起删掉。"
          onConfirm={() => deleteDocument(record.docId)}
        >
          <Button type="link" danger>
            删除
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Space wrap>
        <Form
          form={form}
          layout="inline"
          onFinish={(values) => setFilters(values)}
        >
          <Form.Item name="docId" label="文档 ID">
            <Input allowClear placeholder="模糊匹配" />
          </Form.Item>
          <Form.Item name="source" label="来源">
            <Input allowClear placeholder="模糊匹配" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
          </Form.Item>
        </Form>
        <Upload
          accept=".pdf,.docx,.html,.htm,.txt,.md"
          showUploadList={false}
          beforeUpload={(file) => {
            uploadFile(file);
            return false;
          }}
        >
          <Button type="primary" loading={uploading}>
            上传文档
          </Button>
        </Upload>
      </Space>
      <Table
        rowKey="docId"
        loading={loading}
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 900 }}
        expandable={{
          expandedRowRender: (record) => (
            <Table
              rowKey="id"
              size="small"
              pagination={false}
              dataSource={record.chunks || []}
              columns={[
                {
                  title: "序号",
                  dataIndex: "chunkIndex",
                  width: 80,
                },
                {
                  title: "内容",
                  dataIndex: "content",
                  render: (content) => (
                    <Typography.Paragraph
                      style={{ marginBottom: 0 }}
                      ellipsis={{ rows: 3, tooltip: content }}
                    >
                      {content}
                    </Typography.Paragraph>
                  ),
                },
                {
                  title: "操作",
                  key: "actions",
                  width: 100,
                  render: (_, chunk) => (
                    <Popconfirm
                      title="删除这个片段？"
                      onConfirm={() => deleteChunk(chunk.id)}
                    >
                      <Button type="link" danger>
                        删除
                      </Button>
                    </Popconfirm>
                  ),
                },
              ]}
            />
          ),
        }}
      />
    </Space>
  );
}
