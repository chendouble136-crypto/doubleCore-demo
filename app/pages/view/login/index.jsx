import { Input, Button, Flex, Card, Form } from "antd";
import { useDispatch } from "react-redux";
import curl from "$doublecoreCurl";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import background from "./agent-login-background.jpg";
import { setUser } from "../../store/user";

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const onFinish = (values) => {
    curl({
      method: "post",
      url: "/api/auth/login",
      data: {
        username: values.username,
        password: values.password,
      },
    }).then((res) => {
      if (!res.success) {
        return;
      }
      const nickname = res.data?.nickname || "";
      localStorage.setItem("nickname", nickname);
      dispatch(setUser({ nickname }));
      navigate("/people", { replace: true });
    });
  };

  useEffect(() => {
    localStorage.setItem("nickname", "");
    dispatch(setUser({ nickname: "" }));
  }, []);

  return (
    <Flex
      align="center"
      justify="center"
      style={{
        height: "100vh",
        backgroundImage: `url(${background})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <Card style={{ width: "400px" }} hoverable>
        <Form
          name="basic"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          style={{ maxWidth: 600 }}
          initialValues={{ remember: true }}
          onFinish={onFinish}
          autoComplete="off"
          colon={false}
        >
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: "Please input your username!" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please input your password!" }]}
          >
            <Input type="password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" style={{ width: "100%" }}>
            Login
          </Button>
        </Form>
      </Card>
    </Flex>
  );
}
