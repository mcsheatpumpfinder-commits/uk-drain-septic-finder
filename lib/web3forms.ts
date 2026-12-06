import { formSubject, web3formsAccessKey } from "./site";

type Web3FormFields = Record<string, string>;

type Web3FormResponse = {
  success?: boolean;
  message?: string;
};

export async function submitWeb3Form(fields: Web3FormFields): Promise<void> {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      access_key: web3formsAccessKey,
      botcheck: "",
      ...fields,
      subject: formSubject(fields.subject || "Enquiry"),
    }),
  });

  let result: Web3FormResponse = {};
  try {
    result = (await response.json()) as Web3FormResponse;
  } catch {
    result = {};
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "The form could not be sent. Please try again.");
  }
}
