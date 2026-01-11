// import { EmailTemplate } from '../../../components/EmailTemplate';
import { Resend } from 'resend';
import { env } from '../env';
import { tryCatch } from '@/hooks/try-catch';
if(env.NEXT_RUNTIME !== "nodejs"){
  await tryCatch(Promise.resolve().then(() => require("server-only")));
}

export const resend = new Resend(env.RESEND_API_KEY);
