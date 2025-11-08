import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import PlaceholderImg from "@/assets/icons/AppIcons_text/playstore.png";
import LocalePicker from "@/components/locale-picker";
import SettingButton from "@/layouts/components/setting-button";
import { GLOBAL_CONFIG } from "@/global-config";
import { useUserActions } from "@/store/userStore";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/ui/form";
import GoogleSignInButton from "@/custom/components/buttons/GoogleSignInButton";
import AppleSignInButton from "@/custom/components/buttons/AppleSignInButton";
import RegisterModal from "./register-modal";

const API_URL = "http://localhost:8000";

interface LoginFormData {
  email: string;
  password: string;
}

function LoginPage() {
  const navigate = useNavigate();
  const { setUserToken, setUserInfo } = useUserActions();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const form = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleLogin = async (values: LoginFormData) => {
    if (!values.email || !values.password) {
      toast.error("Wypełnij wszystkie pola");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/firebase/signin/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email.trim(),
          password: values.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setUserToken({
          accessToken: data.idToken,
          refreshToken: data.refreshToken,
        });
        setUserInfo({
          id: data.localId,
          email: data.email,
          username: data.email.split("@")[0],
          avatar: `https://api.dicebear.com/7.x/miniavs/svg?seed=${data.email}`,
        });

        toast.success("Zalogowano pomyślnie!");
        navigate(GLOBAL_CONFIG.defaultRoute, { replace: true });
      } else {
        toast.error(data.detail || "Błąd logowania");
      }
    } catch (error) {
      toast.error("Błąd połączenia z serwerem");
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    toast.info("Logowanie przez Google - wkrótce dostępne");
  };

  const handleAppleSignIn = () => {
    toast.info("Logowanie przez Apple - wkrótce dostępne");
  };

  return (
    <div className="relative grid min-h-svh lg:grid-cols-2 bg-background">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <div className="flex items-center gap-2 font-medium">
            <img src={PlaceholderImg} alt="Logo" className="h-8 w-8" />
            <span className="text-xl font-bold">Trip2Share</span>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-3xl font-bold">Trip2Share</h1>
                <p className="text-muted-foreground">
                  Dziel się podróżami i kosztami
                </p>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleLogin)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    rules={{ required: "Email jest wymagany" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="jan@example.com"
                            autoCapitalize="none"
                            autoCorrect="off"
                            disabled={loading}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    rules={{ required: "Hasło jest wymagane" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hasło</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="••••••••"
                              disabled={loading}
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                              onClick={() => setShowPassword(!showPassword)}
                              disabled={loading}
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Logowanie..." : "Zaloguj się"}
                  </Button>
                </form>
              </Form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    lub
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <GoogleSignInButton
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                />
                <AppleSignInButton
                  onClick={handleAppleSignIn}
                  disabled={loading}
                />
              </div>

              <div className="text-center text-sm">
                Nie masz konta?{" "}
                <Button
                  variant="link"
                  className="px-1"
                  onClick={() => setIsRegisterOpen(true)}
                  disabled={loading}
                >
                  Zarejestruj się
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative hidden bg-background-paper lg:block">
        <img
          src={PlaceholderImg}
          alt="Trip2Share"
          className="absolute inset-0 h-full w-full object-contain p-12"
        />
      </div>

      <div className="absolute right-2 top-2 flex flex-row gap-2 z-10">
        <LocalePicker />
        <SettingButton />
      </div>

      <RegisterModal
        open={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />
    </div>
  );
}

export default LoginPage;
