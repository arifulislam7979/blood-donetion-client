"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  CheckCircle2,
  Clock3,
  Mail,
  PhoneCall,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const EMPTY_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

type ContactFormValues = typeof EMPTY_FORM;
type ContactField = keyof ContactFormValues;
type FieldErrors = Partial<Record<ContactField, string>>;

type ContactFeedback = {
  name: string;
  email: string;
  subject: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldClassName =
  "h-11 rounded-xl border-stone-300 bg-white px-3.5 text-sm text-stone-900 transition placeholder:text-stone-400 focus:border-red-500 focus:ring-3 focus:ring-red-600/15";

const darkFocusRingClassName =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950";

const quickResponsePoints = [
  "Urgent blood requests: within 30 minutes",
  "General questions: within 2 business hours",
  "Emergency helpline available 24/7",
];

function validateContactForm(values: ContactFormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.subject.trim().length < 3) {
    errors.subject = "Add a subject or a phone number so we can reach you.";
  }

  if (values.message.trim().length < 10) {
    errors.message = "Please share at least 10 characters so we can help.";
  }

  return errors;
}

export default function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState<ContactFeedback | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (feedback) feedbackRef.current?.focus();
  }, [feedback]);

  function updateField(field: ContactField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateContactForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback(null);
      return;
    }

    setErrors({});
    setFeedback({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
    });
    setValues(EMPTY_FORM);
  }

  function handleSendAnother() {
    setFeedback(null);
    setErrors({});
    setValues(EMPTY_FORM);
  }

  const firstName = feedback?.name.split(/\s+/)[0] ?? "";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden border-b border-stone-300/70 bg-[#E2E1D8]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.07),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(28,25,23,0.05),transparent_40%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-red-700 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            <span>Contact Us</span>
          </div>

          <h2
            id="contact-heading"
            className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl"
          >
            We&apos;re here for every{" "}
            <span className="text-red-600">urgent question</span>.
          </h2>

          <p className="max-w-2xl text-base leading-relaxed text-stone-600">
            Call the emergency helpline for immediate blood needs, or send the
            BloodBridge team a message and we&apos;ll point you to the right
            support.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-5 lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-stone-800 bg-stone-950 p-6 text-white shadow-sm sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.25),transparent_55%)]"
              />

              <div className="relative">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-red-400">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Emergency Blood Helpline
                </div>

                <a
                  href="tel:+8801700000000"
                  className={`mt-3 block text-3xl font-bold tracking-tight text-white transition-colors hover:text-red-300 sm:text-4xl ${darkFocusRingClassName}`}
                >
                  +880 1700-000000
                </a>

                <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-300">
                  Call for urgent blood needs. Our team will help you find a
                  matching donor or coordinate the next step quickly.
                </p>

                <div className="mt-5 border-t border-white/10 pt-5">
                  <a
                    href="mailto:support@bloodbridge.org"
                    className={`inline-flex max-w-full items-center gap-2.5 text-sm text-stone-200 transition-colors hover:text-white ${darkFocusRingClassName}`}
                  >
                    <Mail
                      className="h-4 w-4 shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                    <span className="break-all">support@bloodbridge.org</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-300/80 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Clock3 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-stone-900">
                    Quick response
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    Urgent requests are reviewed first by our volunteer team.
                  </p>
                </div>
              </div>

              <ul className="mt-5 space-y-3 text-sm text-stone-700">
                {quickResponsePoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex h-full flex-col rounded-2xl border border-stone-300/80 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-start gap-3 border-b border-stone-200 pb-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
                  <Send className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-stone-900">
                    Send us a message
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    Share a question, report a request, or ask about donating.
                  </p>
                </div>
              </div>

              {feedback ? (
                <div
                  ref={feedbackRef}
                  tabIndex={-1}
                  role="status"
                  aria-live="polite"
                  className="mt-6 flex flex-1 flex-col rounded-xl border border-emerald-200 bg-emerald-50 p-5 outline-none sm:p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <h4 className="mt-4 text-lg font-semibold tracking-tight text-emerald-950">
                    Message received
                  </h4>

                  <p className="mt-2 text-sm leading-relaxed text-emerald-900">
                    Thanks, {firstName}. Your message is in our queue and a team
                    member will reply to{" "}
                    <span className="font-semibold">{feedback.email}</span>{" "}
                    soon.
                  </p>

                  <dl className="mt-4 space-y-2 rounded-xl border border-emerald-200/80 bg-white/70 px-4 py-3 text-sm text-emerald-950">
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="font-semibold">Subject:</dt>
                      <dd className="break-words">{feedback.subject}</dd>
                    </div>
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="font-semibold">Name:</dt>
                      <dd className="break-words">{feedback.name}</dd>
                    </div>
                  </dl>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendAnother}
                    className="mt-5 h-11 w-full rounded-xl border-emerald-300 bg-white px-4 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 sm:w-auto"
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form
                  noValidate
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label
                        htmlFor="contact-name"
                        className="text-sm font-semibold text-stone-800"
                      >
                        Full Name
                      </Label>
                      <Input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={values.name}
                        onChange={(event) =>
                          updateField("name", event.target.value)
                        }
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? "contact-name-error" : undefined
                        }
                        className={cn(
                          fieldClassName,
                          errors.name && "border-red-400 focus:border-red-500",
                        )}
                      />
                      {errors.name ? (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="contact-email"
                        className="text-sm font-semibold text-stone-800"
                      >
                        Email
                      </Label>
                      <Input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={values.email}
                        onChange={(event) =>
                          updateField("email", event.target.value)
                        }
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "contact-email-error" : undefined
                        }
                        className={cn(
                          fieldClassName,
                          errors.email && "border-red-400 focus:border-red-500",
                        )}
                      />
                      {errors.email ? (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="text-xs font-medium text-red-600"
                        >
                          {errors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="contact-subject"
                      className="text-sm font-semibold text-stone-800"
                    >
                      Subject / Phone
                    </Label>
                    <Input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      autoComplete="tel"
                      placeholder="e.g. Urgent blood request or +880 1XXX-XXXXXX"
                      value={values.subject}
                      onChange={(event) =>
                        updateField("subject", event.target.value)
                      }
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={
                        errors.subject ? "contact-subject-error" : undefined
                      }
                      className={cn(
                        fieldClassName,
                        errors.subject && "border-red-400 focus:border-red-500",
                      )}
                    />
                    {errors.subject ? (
                      <p
                        id="contact-subject-error"
                        role="alert"
                        className="text-xs font-medium text-red-600"
                      >
                        {errors.subject}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="contact-message"
                      className="text-sm font-semibold text-stone-800"
                    >
                      Message
                    </Label>
                    <Textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      placeholder="Tell us what you need help with. Include your district and blood group if relevant."
                      value={values.message}
                      onChange={(event) =>
                        updateField("message", event.target.value)
                      }
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? "contact-message-error" : undefined
                      }
                      className={cn(
                        fieldClassName,
                        "min-h-32 resize-y py-3",
                        errors.message && "border-red-400 focus:border-red-500",
                      )}
                    />
                    {errors.message ? (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="text-xs font-medium text-red-600"
                      >
                        {errors.message}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="submit"
                    className="h-12 w-full rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send message
                  </Button>

                  <p className="flex items-start gap-2 text-xs leading-relaxed text-stone-500">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                      aria-hidden="true"
                    />
                    Your details are used only to respond to this message. For
                    emergencies, please call the helpline above.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
