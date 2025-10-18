import { Icon } from "@/components/icon";
import { useUserInfo } from "@/store/userStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { useTranslation } from "react-i18next";

export default function ProfileTab() {
    const { t } = useTranslation();
    const { username } = useUserInfo();
    const AboutItems = [
        {
            icon: <Icon icon="fa-solid:user" size={18} />,
             label: t("sys.profile.fullName"),
            val: username,
        },
        {
            icon: <Icon icon="eos-icons:role-binding" size={18} />,
            label: t("sys.profile.role"),
            val: t("sys.profile.roleValue"),
        },
        {
            icon: <Icon icon="tabler:location-filled" size={18} />,
            label: t("sys.profile.country"),
            val: t("sys.profile.countryValue"),
        },
        {
            icon: <Icon icon="ion:language" size={18} />,
            label: t("sys.profile.language"),
            val: t("sys.profile.languageValue"),
        },
        {
            icon: <Icon icon="ph:phone-fill" size={18} />,
            label: t("sys.profile.contact"),
            val: "(123)456-7890",
        },
        {
            icon: <Icon icon="ic:baseline-email" size={18} />,
            label: t("sys.profile.email"),
            val: username,
        },
    ];

    return (
        <div className="flex items-center justify-center">
            <div className="grid grid-cols-1">
                <Card>
                    <CardHeader>
                        <CardTitle>{t("sys.profile.about")}</CardTitle>
                        <CardDescription>{t("sys.profile.aboutDescription")}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-4">
                            {AboutItems.map((item) => (
                                <div className="flex" key={item.label}>
                                    <div className="mr-2">{item.icon}</div>
                                    <div className="mr-2">{item.label}:</div>
                                    <div className="opacity-50">{item.val}</div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
