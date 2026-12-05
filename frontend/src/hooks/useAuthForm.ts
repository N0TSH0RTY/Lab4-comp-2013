import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";

import type {
    AuthFormData,
    AuthMode,
    AuthResponse,
    UseAuthFormReturn
} from "../types/authTypes";

export default function useAuthForm(mode: AuthMode): UseAuthFormReturn {

    const [formData, setFormData] = useState<AuthFormData>({
        username: "",
        password: ""
    });

    const [postResponse, setPostResponse] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    const navigate = useNavigate();

    const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
        setFormData(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleOnSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        setLoading(true);
        setPostResponse("");

        try {
            const response = await axios.post<AuthResponse>(
                `http://localhost:3000/${mode}`,
                formData
            );

            setPostResponse(response.data.message);

            if (mode === "login") {
                if (response.data.token) {
                    Cookies.set("JWTAuthentication", response.data.token, {
                        sameSite: "strict",
                        expires: 1 / 24
                    });

                    navigate("/private");
                } else {
                    setPostResponse("Authentication token not found");
                }
            } else {
                setFormData({
                    username: "",
                    password: ""
                });
            }

        } catch (error) {
            if (axios.isAxiosError(error)) {
                setPostResponse(
                    error.response?.data.message ??
                    "Unable to connect to the server"
                );
            } else {
                setPostResponse("Something went wrong");
            }
        } finally {
            setLoading(false);
        }
    };

    return {
        formData,
        postResponse,
        loading,
        handleOnChange,
        handleOnSubmit
    };
}