import { DEFAULT_SERVER_ERROR_MESSAGE } from 'next-safe-action';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';

type ActionResult = { serverError?: string; validationErrors?: unknown };

export async function runAction<T extends ActionResult>(action: Promise<T>, errorMessage: string) {
  // 通信エラーなどの例外もエラーとして扱う
  const res = await action.catch(() => undefined);
  if (res && !res.serverError && !res.validationErrors) return res;

  const serverError = res?.serverError;
  toast.error(
    serverError && serverError !== DEFAULT_SERVER_ERROR_MESSAGE ? serverError : errorMessage,
  );
}

export function submitSetting<TInput extends FieldValues, TOutput extends TInput>(
  form: UseFormReturn<TInput, unknown, TOutput>,
  action: (values: TOutput) => Promise<ActionResult>,
) {
  return form.handleSubmit(async (values) => {
    const res = await runAction(
      action(values),
      '設定の更新中に問題が発生しました。時間をおいて再度お試しください。',
    );
    if (res) form.reset(values);
  });
}
