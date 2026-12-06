import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  message,
} from "antd";
import curl from "$doublecoreCurl";

const sexOptions = [
  { value: 1, label: "男" },
  { value: 2, label: "女" },
];

function sexLabel(sex) {
  const value = Number(sex);
  if (value === 1) return "男";
  if (value === 2) return "女";
  return "";
}

function compactQuery(values) {
  const query = {};
  Object.entries(values || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query[key] = value;
    }
  });
  return query;
}

export default function People() {
  const [queryForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState({});
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchList = useCallback(async (nextPage, nextSize, nextFilters) => {
    setLoading(true);
    const res = await curl({
      method: "get",
      url: "/api/user/list",
      query: {
        ...nextFilters,
        page: nextPage,
        size: nextSize,
      },
    });
    setLoading(false);
    if (!res?.success) {
      return;
    }
    const rows = Array.isArray(res.data) ? res.data : res.data?.list || [];
    const nextTotal = res.metadata?.total ?? res.data?.total ?? rows.length;
    setList(rows);
    setTotal(nextTotal);
  }, []);

  useEffect(() => {
    fetchList(1, 10, {});
  }, [fetchList]);

  const onSearch = (values) => {
    const nextFilters = compactQuery(values);
    setFilters(nextFilters);
    setPage(1);
    fetchList(1, pageSize, nextFilters);
  };

  const onReset = () => {
    queryForm.resetFields();
    setFilters({});
    setPage(1);
    fetchList(1, pageSize, {});
  };

  const openCreate = () => {
    setEditing(null);
    editForm.resetFields();
    editForm.setFieldsValue({ sex: 1, desc: "" });
    setOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    editForm.setFieldsValue({
      username: record.username,
      nickname: record.nickname,
      sex: Number(record.sex) || 1,
      desc: record.desc || "",
    });
    setOpen(true);
  };

  const onDelete = async (record) => {
    const res = await curl({
      method: "delete",
      url: `/api/user/${record.user_id}`,
    });
    if (!res?.success) {
      return;
    }
    message.success("已删除");
    const nextPage = list.length === 1 && page > 1 ? page - 1 : page;
    setPage(nextPage);
    fetchList(nextPage, pageSize, filters);
  };

  const onSubmit = async () => {
    const values = await editForm.validateFields();
    setSaving(true);
    const res = editing
      ? await curl({
          method: "put",
          url: `/api/user/${editing.user_id}`,
          data: {
            nickname: values.nickname,
            desc: values.desc,
            sex: values.sex,
          },
        })
      : await curl({
          method: "post",
          url: "/api/user",
          data: {
            username: values.username,
            nickname: values.nickname,
            desc: values.desc,
            sex: values.sex,
          },
        });
    setSaving(false);
    if (!res?.success) {
      return;
    }
    message.success(editing ? "已更新" : "已新增");
    setOpen(false);
    const nextPage = editing ? page : 1;
    setPage(nextPage);
    fetchList(nextPage, pageSize, filters);
  };

  const columns = [
    { title: "用户名", dataIndex: "username" },
    { title: "昵称", dataIndex: "nickname" },
    {
      title: "性别",
      dataIndex: "sex",
      width: 80,
      render: (sex) => sexLabel(sex),
    },
    { title: "描述", dataIndex: "desc", ellipsis: true },
    {
      title: "操作",
      width: 160,
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确认删除该用户？"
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
      <Form form={queryForm} layout="inline" onFinish={onSearch}>
        <Form.Item name="username" label="用户名">
          <Input allowClear placeholder="用户名" />
        </Form.Item>
        <Form.Item name="nickname" label="昵称">
          <Input allowClear placeholder="昵称" />
        </Form.Item>
        <Form.Item name="sex" label="性别">
          <Select
            allowClear
            placeholder="全部"
            options={sexOptions}
            style={{ width: 120 }}
          />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
            <Button onClick={onReset}>重置</Button>
          </Space>
        </Form.Item>
      </Form>

      <Button type="primary" onClick={openCreate}>
        新增用户
      </Button>

      <Table
        rowKey="user_id"
        loading={loading}
        columns={columns}
        dataSource={list}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (count) => `共 ${count} 条`,
          onChange: (nextPage, nextSize) => {
            setPage(nextPage);
            setPageSize(nextSize);
            fetchList(nextPage, nextSize, filters);
          },
        }}
      />

      <Modal
        title={editing ? "编辑用户" : "新增用户"}
        open={open}
        confirmLoading={saving}
        okText="保存"
        cancelText="取消"
        onOk={onSubmit}
        onCancel={() => setOpen(false)}
        destroyOnClose
      >
        <Form form={editForm} layout="vertical" preserve={false}>
          <Form.Item
            name="username"
            label="用户名"
            rules={editing ? [] : [{ required: true, message: "请输入用户名" }]}
          >
            <Input disabled={!!editing} placeholder="用户名" />
          </Form.Item>
          <Form.Item
            name="nickname"
            label="昵称"
            rules={[{ required: true, message: "请输入昵称" }]}
          >
            <Input placeholder="昵称" />
          </Form.Item>
          <Form.Item
            name="sex"
            label="性别"
            rules={[{ required: true, message: "请选择性别" }]}
          >
            <Select options={sexOptions} placeholder="性别" />
          </Form.Item>
          <Form.Item name="desc" label="描述">
            <Input.TextArea rows={3} placeholder="描述" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
