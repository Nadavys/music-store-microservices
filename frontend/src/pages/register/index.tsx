import { AuthPage } from "@refinedev/mui";
import { AuthTitle } from "../../components";

export const Register = () => (
  <AuthPage
    type="register"
    title={<AuthTitle />}
    formProps={{ defaultValues: { name: "", email: "", password: "" } }}
  />
);
