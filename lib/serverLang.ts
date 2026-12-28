import { cookies } from "next/headers";
import { LANG_COOKIE, parseLang } from "./i18n";

export const getLang = async () => parseLang((await cookies()).get(LANG_COOKIE)?.value);
