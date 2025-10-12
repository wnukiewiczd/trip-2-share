import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/ui/card";
import { useTranslation } from "react-i18next";

export default function AboutUsPage() {
    const { t } = useTranslation();

    return (
        <Card className="max-w-xl mx-auto p-6">
            <CardHeader>
                <CardTitle className="text-3xl font-extrabold mb-2">
                    {t("sys.aboutUs.title")}
                </CardTitle>
                <CardDescription className="text-lg text-gray-400 max-w-md mb-4">
                    {t("sys.aboutUs.subtitle")}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                    <h2 className="text-xl font-semibold mb-2">
                        {t("sys.aboutUs.creatorsTitle")}
                    </h2>
                    <ul className="list-disc list-inside space-y-1 text-base">
                        <li>Sławomir Stefański</li>
                        <li>Maciej Andrzejewski</li>
                        <li>Sebastian Wróbel</li>
                        <li>Dawid Wnukiewicz</li>
                    </ul>

                    <h2 className="text-xl font-semibold mt-6 mb-2">
                        {t("sys.aboutUs.aboutAppTitle")}
                    </h2>
                    <p className="mb-4 text-base text-gray-300 leading-relaxed">
                        {t("sys.aboutUs.description1")}
                    </p>
                    <p className="mb-4 text-base text-gray-300 leading-relaxed">
                        {t("sys.aboutUs.description2")}
                    </p>
                </div>
                <div className="flex-1 flex justify-center items-start">
                    <img
                        src="/src/assets/images/characters/character_4.png"
                        alt={t("sys.aboutUs.logoAlt")}
                        className="rounded-lg shadow-lg max-w-full max-h-64 object-contain"
                    />
                </div>
            </CardContent>
        </Card>
    );
}
