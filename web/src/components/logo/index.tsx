import { cn } from "@/utils";
import { NavLink } from "react-router";
import LogoImage from "@/assets/icons/AppIcons_no_text/bez-napisu-1024.png";

interface Props {
    size?: number | string;
    className?: string;
}

function Logo({ size = 50, className }: Props) {
    return (
        <NavLink to="/" className={cn(className)}>
            <img 
                src={LogoImage} 
                alt="Trip-2-Share Logo" 
                style={{ width: size, height: size }} 
                className="object-contain"
            />
        </NavLink>
    );
}

export default Logo;
