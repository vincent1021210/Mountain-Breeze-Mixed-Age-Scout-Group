import type { FormEvent } from "react";

/** 將瀏覽器內建必填／格式提示改為中文 */
export function onChineseInvalid(e: FormEvent<HTMLFormElement>) {
  const el = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  if (!el || !("validity" in el) || !el.validity) return;

  if (el.validity.valueMissing) {
    el.setCustomValidity("請填寫此欄位");
  } else if (el.validity.typeMismatch) {
    el.setCustomValidity("請輸入正確格式");
  } else if (el.validity.patternMismatch) {
    el.setCustomValidity("格式不正確");
  } else if (el.validity.tooShort) {
    el.setCustomValidity("內容過短");
  } else if (el.validity.tooLong) {
    el.setCustomValidity("內容過長");
  } else {
    el.setCustomValidity("");
  }
}

export function onChineseInput(e: FormEvent<HTMLFormElement>) {
  const el = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  el.setCustomValidity?.("");
}
