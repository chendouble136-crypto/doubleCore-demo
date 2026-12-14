import { Button, Layout, Menu, theme, message, Avatar, Dropdown } from "antd";
import {
  BookOutlined,
  CommentOutlined,
  HistoryOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  NodeIndexOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import curl from "$doublecoreCurl";
import "./index.less";

const { Header, Sider, Content } = Layout;

export default function Layouts() {
  const [collapsed, setCollapsed] = useState(false);
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();
  const selectedKey = location.pathname.startsWith("/trace")
    ? "trace"
    : location.pathname.startsWith("/checkpoint")
      ? "checkpoint"
    : location.pathname.startsWith("/seek")
      ? "seek"
      : location.pathname.startsWith("/knowledge")
        ? "knowledge"
        : "people";
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const handleLogout = async (needMsg = true) => {
    await curl({
      method: "post",
      url: "/api/auth/logout",
    });
    needMsg && message.warning("登陆失效，请重新登陆！");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    !user.nickname && handleLogout();
  }, [user]);

  return (
    user.nickname && (
      <Layout style={{ minHeight: "100vh" }}>
        <Sider trigger={null} collapsible collapsed={collapsed}>
          <div className="demo-logo-vertical" />
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selectedKey]}
            onClick={({ key }) => {
              if (key === "people") {
                navigate("/people");
              }
              if (key === "seek") {
                navigate("/seek");
              }
              if (key === "checkpoint") {
                navigate("/checkpoint");
              }
              if (key === "trace") {
                navigate("/trace");
              }
              if (key === "knowledge") {
                navigate("/knowledge");
              }
            }}
            items={[
              {
                key: "people",
                icon: <UserOutlined />,
                label: "人员管理",
              },
              {
                key: "seek",
                icon: <CommentOutlined />,
                label: "doubleSeek",
              },
              {
                key: "checkpoint",
                icon: <HistoryOutlined />,
                label: "历史会话",
              },
              {
                key: "trace",
                icon: <NodeIndexOutlined />,
                label: "轨迹管理",
              },
              {
                key: "knowledge",
                icon: <BookOutlined />,
                label: "知识库",
              },
            ]}
          />
        </Sider>
        <Layout>
          <Header
            style={{
              padding: 0,
              background: colorBgContainer,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: "16px",
                width: 64,
                height: 64,
              }}
            />
            <Dropdown
              menu={{
                items: [
                  {
                    key: "logout",
                    label: (
                      <span onClick={() => handleLogout(false)}>Log out</span>
                    ),
                  },
                ],
              }}
              placement="bottom"
            >
              <Avatar
                style={{
                  backgroundColor: "#f56a00",
                  verticalAlign: "middle",
                  margin: "0 15px",
                  cursor: "pointer",
                }}
                size="large"
                gap={4}
              >
                {user.nickname}
              </Avatar>
            </Dropdown>
          </Header>
          <Content
            style={{
              margin: "24px 16px",
              padding: 24,
              minHeight: 280,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    )
  );
}
