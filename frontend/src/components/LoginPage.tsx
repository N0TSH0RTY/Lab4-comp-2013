import useAuthForm from "../hooks/useAuthForm";
import FormComponent from "./FormComponents";

export default function LoginPage() {
    const auth = useAuthForm("login");

    return (
        <FormComponent
            {...auth}
            currentPage="Login"
            nextPage="register"
        />
    );
}
