import { AuthPage } from "@refinedev/mui";
import { AuthTitle } from "../../components";

export const Login = () => (
  <AuthPage
    type="login"
    title={<AuthTitle />}
    formProps={{ defaultValues: { email: "user1@example.com", password: "a12345" } }}
  />
);
