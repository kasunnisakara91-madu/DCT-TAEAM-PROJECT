import { AlertTriangle, CheckCircle2, Loader2, Lock, MessageCircle } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ONBOARDING_STEPS, ROLE_OPTIONS, WHATSAPP_CONTACT_URL } from '../data/clanData';

interface RegistrationSectionProps {
  totalRegistered: number | null;
  onRegistrationSuccess: () => void;
}

interface FormValues {
  username: string;
  fullName: string;
  email: string;
  whatsapp: string;
  role: string;
}

interface ConfirmedEntry {
  id: string;
  username: string;
  role: string;
  createdAt: string;
}

const INITIAL_VALUES: FormValues = {
  username: '',
  fullName: '',
  email: '',
  whatsapp: '',
  role: 'Assault',
};

export function RegistrationSection({
  totalRegistered,
  onRegistrationSuccess,
}: RegistrationSectionProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedEntry | null>(null);

  const validateClient = (data: FormValues) => {
    const errors: Partial<Record<keyof FormValues, string>> = {};
    const username = data.username.trim();
    const fullName = data.fullName.trim();
    const email = data.email.trim();
    const whatsapp = data.whatsapp.trim();
    const digitsOnly = whatsapp.replace(/\D/g, '');

    if (!username || username.length < 3 || !/^[A-Za-z0-9._-]+$/.test(username)) {
      errors.username =
        'Use 3–24 characters (letters, numbers, dots, underscores, or hyphens).';
    }
    if (!fullName || fullName.length < 2) {
      errors.fullName = 'Enter your full name (at least 2 characters).';
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (
      !whatsapp ||
      !/^\+?[\d\s()-]{7,24}$/.test(whatsapp) ||
      digitsOnly.length < 7 ||
      digitsOnly.length > 18
    ) {
      errors.whatsapp = 'Include your country code and 7–18 digits (example: +94 77 123 4567).';
    }
    return errors;
  };

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const clientErrors = validateClient(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: values.username.trim(),
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          whatsapp: values.whatsapp.trim(),
          role: values.role,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors);
        }
        setSubmitError(data.error || 'Could not submit registration. Please try again.');
        return;
      }

      setConfirmed({
        id: data.registration?.id || 'DCT-PENDING',
        username: data.registration?.username || values.username.trim(),
        role: data.registration?.role || values.role,
        createdAt: data.registration?.createdAt || new Date().toISOString(),
      });
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      onRegistrationSuccess();
    } catch {
      setSubmitError('Unable to reach the server. Please check your connection and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="registration"
      className="relative border-y border-[#A6FF8F]/14 bg-[#080B08] py-20 sm:py-28"
    >
      <div className="dct-grid-overlay pointer-events-none absolute inset-0 opacity-25" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Onboarding guide & security reassurance */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-sm font-medium tracking-[0.1em] text-[#A6FF8F]">
                Registration
              </p>
              <h2 className="mt-2 font-display text-balance text-4xl font-bold tracking-[0.02em] text-[#F4F7F4] sm:text-5xl">
                Claim your spot in the roster
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A6B0A6]">
                Every application is sent directly to our secure backend server for admin
                verification. Submit your accurate WhatsApp number so leadership can reach
                you for trial matches.
              </p>

              <div className="mt-10 space-y-7">
                {ONBOARDING_STEPS.map((step) => (
                  <div key={step.index} className="flex gap-4">
                    <span className="mt-0.5 shrink-0 font-mono text-sm tabular-nums text-[#A6FF8F]">
                      {step.index}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F4F7F4]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#A6B0A6]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 border-t border-[#A6FF8F]/16 pt-6">
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#A6FF8F]" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-[#A6B0A6]">
                  <p className="font-medium text-[#E4ECE4]">
                    Protected backend handling
                  </p>
                  <p className="mt-1">
                    Submitted player contact details are validated server-side and never
                    exposed publicly in browser storage.
                    {totalRegistered !== null && (
                      <>
                        {' '}
                        <span className="font-mono tabular-nums text-[#A6FF8F]">
                          {totalRegistered}
                        </span>{' '}
                        {totalRegistered === 1 ? 'applicant' : 'applicants'} currently logged.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Registration Form Card */}
          <div className="lg:col-span-7">
            <div className="dct-glow-card h-full rounded-2xl bg-[#101410] p-6 sm:p-8 lg:p-10">
              {confirmed ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex h-full flex-col justify-center py-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#A6FF8F]/45 bg-[#A6FF8F]/12 text-[#A6FF8F]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <h3 className="mt-5 font-display text-3xl font-bold text-[#F4F7F4]">
                    Registration Confirmed
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[#B6C0B6]">
                    Welcome to the queue, <span className="font-semibold text-[#F4F7F4]">{confirmed.username}</span>.
                    Your application has been stored securely on our server and awaits admin
                    review.
                  </p>

                  <dl className="mt-7 grid gap-4 border-y border-[#A6FF8F]/16 py-5 sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-[#A6B0A6]">Reference ID</dt>
                      <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-[#A6FF8F]">
                        {confirmed.id}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#A6B0A6]">Primary Role</dt>
                      <dd className="mt-1 text-sm font-medium text-[#F4F7F4]">
                        {confirmed.role}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#A6B0A6]">Application Status</dt>
                      <dd className="mt-1 text-sm font-medium text-[#A6FF8F]">
                        Pending Review
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href={WHATSAPP_CONTACT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dct-btn-neon inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Message on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmed(null)}
                      className="dct-btn-outline inline-flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-medium"
                    >
                      Submit Another Application
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="border-b border-[#A6FF8F]/14 pb-4">
                    <h3 className="font-display text-2xl font-bold text-[#F4F7F4]">
                      Player Application Form
                    </h3>
                    <p className="mt-1 text-sm text-[#A6B0A6]">
                      All marked fields are required for roster verification.
                    </p>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-[#E8C96B]/45 bg-[#E8C96B]/10 px-4 py-3 text-sm text-[#F5E6B3]"
                    >
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C96B]"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-username"
                        className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                      >
                        Username *
                      </label>
                      <input
                        id="reg-username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        placeholder="e.g. TitanGhost"
                        value={values.username}
                        onChange={(e) => handleChange('username', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.username)}
                        aria-describedby={fieldErrors.username ? 'reg-username-err' : undefined}
                        className={`min-h-[46px] w-full rounded-lg border bg-[#050505] px-4 py-2.5 text-sm text-[#F4F7F4] placeholder-[#6B766B] transition-colors focus:border-[#A6FF8F] focus:outline-none ${
                          fieldErrors.username
                            ? 'border-[#E8C96B]/70'
                            : 'border-[#A6FF8F]/22'
                        }`}
                      />
                      {fieldErrors.username && (
                        <p
                          id="reg-username-err"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E8C96B]"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.username}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="reg-fullname"
                        className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="reg-fullname"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Alex Fernando"
                        value={values.fullName}
                        onChange={(e) => handleChange('fullName', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        aria-describedby={fieldErrors.fullName ? 'reg-fullname-err' : undefined}
                        className={`min-h-[46px] w-full rounded-lg border bg-[#050505] px-4 py-2.5 text-sm text-[#F4F7F4] placeholder-[#6B766B] transition-colors focus:border-[#A6FF8F] focus:outline-none ${
                          fieldErrors.fullName
                            ? 'border-[#E8C96B]/70'
                            : 'border-[#A6FF8F]/22'
                        }`}
                      />
                      {fieldErrors.fullName && (
                        <p
                          id="reg-fullname-err"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E8C96B]"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.fullName}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="player@example.com"
                      value={values.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'reg-email-err' : undefined}
                      className={`min-h-[46px] w-full rounded-lg border bg-[#050505] px-4 py-2.5 text-sm text-[#F4F7F4] placeholder-[#6B766B] transition-colors focus:border-[#A6FF8F] focus:outline-none ${
                        fieldErrors.email
                          ? 'border-[#E8C96B]/70'
                          : 'border-[#A6FF8F]/22'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p
                        id="reg-email-err"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E8C96B]"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{fieldErrors.email}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-whatsapp"
                        className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                      >
                        WhatsApp Number *
                      </label>
                      <input
                        id="reg-whatsapp"
                        name="whatsapp"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+94 77 123 4567"
                        value={values.whatsapp}
                        onChange={(e) => handleChange('whatsapp', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.whatsapp)}
                        aria-describedby={fieldErrors.whatsapp ? 'reg-whatsapp-err' : undefined}
                        className={`min-h-[46px] w-full rounded-lg border bg-[#050505] px-4 py-2.5 text-sm text-[#F4F7F4] placeholder-[#6B766B] transition-colors focus:border-[#A6FF8F] focus:outline-none ${
                          fieldErrors.whatsapp
                            ? 'border-[#E8C96B]/70'
                            : 'border-[#A6FF8F]/22'
                        }`}
                      />
                      {fieldErrors.whatsapp && (
                        <p
                          id="reg-whatsapp-err"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-[#E8C96B]"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.whatsapp}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="reg-role"
                        className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                      >
                        Preferred Role
                      </label>
                      <select
                        id="reg-role"
                        name="role"
                        value={values.role}
                        onChange={(e) => handleChange('role', e.target.value)}
                        className="min-h-[46px] w-full rounded-lg border border-[#A6FF8F]/22 bg-[#050505] px-4 py-2.5 text-sm text-[#F4F7F4] transition-colors focus:border-[#A6FF8F] focus:outline-none"
                      >
                        {ROLE_OPTIONS.map((role) => (
                          <option key={role} value={role} className="bg-[#101410] text-[#F4F7F4]">
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="dct-btn-neon flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-bold tracking-[0.06em] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Submitting Application...
                        </>
                      ) : (
                        'Submit Registration'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
