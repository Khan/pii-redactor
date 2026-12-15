import atIcon from "@phosphor-icons/core/bold/at-bold.svg";
import buildingsIcon from "@phosphor-icons/core/bold/buildings-bold.svg";
import cakeIcon from "@phosphor-icons/core/bold/cake-bold.svg";
import creditCardIcon from "@phosphor-icons/core/bold/credit-card-bold.svg";
import envelopeIcon from "@phosphor-icons/core/bold/envelope-simple-bold.svg";
import idCardIcon from "@phosphor-icons/core/bold/identification-card-bold.svg";
import keyIcon from "@phosphor-icons/core/bold/key-bold.svg";
import linkIcon from "@phosphor-icons/core/bold/link-bold.svg";
import linkSimpleIcon from "@phosphor-icons/core/bold/link-simple-bold.svg";
import mapPinIcon from "@phosphor-icons/core/bold/map-pin-bold.svg";
import phoneIcon from "@phosphor-icons/core/bold/phone-bold.svg";
import userIcon from "@phosphor-icons/core/bold/user-bold.svg";
import usersIcon from "@phosphor-icons/core/bold/users-bold.svg";
import cursorTextIcon from "@phosphor-icons/core/bold/cursor-text-bold.svg";

const ICONS: Record<string, string> = {
    PERSON: userIcon,
    PERSON_L2: usersIcon,
    EMAIL: envelopeIcon,
    PHONE: phoneIcon,
    ADDRESS: mapPinIcon,
    DATE_OF_BIRTH: cakeIcon,
    ID_NUMBER: idCardIcon,
    FINANCIAL: creditCardIcon,
    USERNAME: atIcon,
    URL: linkIcon,
    URL_L2: linkSimpleIcon,
    ORG: buildingsIcon,
    SECRET: keyIcon,
    CUSTOM: cursorTextIcon,
};

/** Phosphor icon for a label, shown in preview tags; unknown labels get none. */
export function labelIcon(label: string): string | undefined {
    return ICONS[label];
}
