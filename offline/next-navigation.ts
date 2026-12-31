import { navigate, usePath } from './router';

const router = { push: navigate, replace: navigate };
export const useRouter = () => router;
export const usePathname = usePath;
