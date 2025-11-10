import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import PlaceholderImg from "@/assets/icons/AppIcons_text/playstore.png";
import LocalePicker from "@/components/locale-picker";
import SettingButton from "@/layouts/components/setting-button";
import { signUp } from "@shared/api/services/firebase-service";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/ui/form";
import { Input } from "@/ui/input";
import { Button } from "@/ui/button";

interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
}

function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterFormData>({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleRegister = async (values: RegisterFormData) => {
    if (!values.email || !values.password || !values.confirmPassword) {
      toast.error("Wypełnij wszystkie pola");
      return;
    }

    if (values.password !== values.confirmPassword) {
      toast.error("Hasła nie są identyczne!");
      return;
    }

    if (values.password.length < 6) {
      toast.error("Hasło musi mieć minimum 6 znaków");
      return;
    }

    setLoading(true);
    try {
      await signUp({
        email: values.email.trim(),
        password: values.password,
      });

      toast.success("Konto zostało utworzone! Możesz się zalogować.");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Nie udało się utworzyć konta";

      toast.error(errorMessage);
      console.error("Registration error:", error);
    } finally {
      setLoading(false);
    }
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
                <h1 className="text-3xl font-bold">Rejestracja</h1>
                <p className="text-muted-foreground">
                  Utwórz nowe konto w Trip2Share
                </p>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleRegister)}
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
                            placeholder="Adres e-mail"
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

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    rules={{
                      required: "Potwierdź hasło",
                      validate: (value) =>
                        value === form.getValues("password") ||
                        "Hasła nie są identyczne",
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Potwierdź hasło</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="••••••••"
                              disabled={loading}
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                              onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                              }
                              disabled={loading}
                            >
                              {showConfirmPassword ? (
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
                    {loading ? "Rejestrowanie..." : "Zarejestruj się"}
                  </Button>

                  <div className="text-center text-sm">
                    Masz już konto?{" "}
                    <Button
                      variant="link"
                      className="px-1"
                      onClick={() => navigate("/login")}
                      disabled={loading}
                    >
                      Zaloguj się
                    </Button>
                  </div>
                </form>
              </Form>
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
    </div>
  );
}

export default RegisterPage;
