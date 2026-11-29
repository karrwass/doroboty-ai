import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { usePrototype } from "./store";
import { serializeState, MAX_IMPORT_BYTES } from "./storage";
import { Page, PageTitle } from "./shell";

export function downloadText(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function SettingsPage() {
  const { state, reset, importState, original } = usePrototype();
  const [pending, setPending] = useState<"reset" | "import" | null>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setError("");
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setError("Plik jest za duży (maksymalnie 2 MB).");
      return;
    }
    try {
      setRaw(await file.text());
      setPending("import");
    } catch {
      setError("Nie udało się odczytać pliku.");
    }
  }
  function confirm() {
    if (pending === "reset") {
      reset();
      setMessage("Przywrócono scenariusz początkowy.");
    } else if (importState(raw)) {
      setMessage("Dane zostały zaimportowane.");
    }
    setPending(null);
  }
  return (
    <Page>
      <PageTitle lead="Zmiany są zapisane tylko w tej przeglądarce. Wysłanie linku innej osobie nie przenosi Twoich danych.">
        Ustawienia prototypu
      </PageTitle>
      <section className="ds-card" aria-labelledby="data-title">
        <h2 id="data-title" className="ds-h2c">
          Dane scenariusza
        </h2>
        <p className="ds-sentence">
          Eksport pozwala przekazać scenariusz lub zachować kopię. Jeśli zresetujesz albo
          zaimportujesz dane, lokalne zmiany zostaną zastąpione.
        </p>
        <div className="ds-actions" style={{ marginTop: 0 }}>
          <Button
            variant="outline"
            onClick={() => downloadText("doroboty-scenariusz.json", serializeState(state))}
          >
            Eksportuj dane
          </Button>
          <label className="ds-btn ds-btn-secondary">
            Importuj dane
            <input
              className="sr-only"
              type="file"
              accept="application/json,.json"
              aria-label="Importuj plik scenariusza"
              onChange={readFile}
            />
          </label>
          {original !== null && (
            <Button
              variant="outline"
              onClick={() =>
                downloadText("doroboty-zapis-do-odzyskania.txt", original, "text/plain")
              }
            >
              Pobierz poprzedni zapis
            </Button>
          )}
          <Button variant="destructive" onClick={() => setPending("reset")}>
            Resetuj scenariusz
          </Button>
        </div>
        {error && (
          <p className="ds-error" role="alert" style={{ marginTop: "var(--space-3)" }}>
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="ds-meta" style={{ marginTop: "var(--space-3)" }}>
            {message}
          </p>
        )}
      </section>
      <section className="ds-card ds-section" aria-labelledby="about-title">
        <h2 id="about-title" className="ds-h2c">
          O prototypie
        </h2>
        <p style={{ margin: 0 }}>
          Wybór osoby zastępuje logowanie. Propozycje AI, Match Score i podsumowania odtwarzają
          przygotowany scenariusz; nie oceniają kompetencji. Używaj przykładowych danych i CV.
        </p>
      </section>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(v) => {
          if (!v) setPending(null);
        }}
        title={pending === "reset" ? "Zresetować scenariusz?" : "Zastąpić dane scenariusza?"}
        description="Ta operacja zastąpi lokalne zmiany. Możesz najpierw wyeksportować dane."
        label={pending === "reset" ? "Resetuj" : "Importuj"}
        pending={false}
        onConfirm={confirm}
      />
    </Page>
  );
}
export function PrivacyPage() {
  return (
    <Page>
      <h1 className="ds-title">Prywatność prototypu</h1>
      <section className="ds-card" aria-label="Zasady prywatności">
        <p style={{ marginTop: 0 }}>
          Ta wersja służy do ćwiczeń i testów interfejsu. Nie wpisuj prawdziwych danych osobowych
          ani poufnych informacji.
        </p>
        <p>
          Profile, aplikacje i ustawienia pozostają w pamięci tej przeglądarki. Aplikacja nie wysyła
          ich do bazy ani dostawcy AI. Plik eksportu zawiera cały lokalny scenariusz, w tym notatki.
        </p>
        <p>
          Udostępniona wersja może zbierać anonimowe statystyki użycia w PostHog (serwery w UE):
          odsłony ekranów, kliknięte przyciski i linki oraz zdarzenia takie jak „aplikacja wysłana”,
          z rolą wybranej przykładowej osoby. Nie zbiera treści wpisanych w pola, nie nagrywa sesji
          i nie zapisuje plików cookie ani identyfikatora w przeglądarce, więc po odświeżeniu strony
          jesteś nowym, anonimowym odwiedzającym. Jeśli przeglądarka wysyła sygnał „Do Not Track”,
          statystyki są wyłączone.
        </p>
        <p style={{ marginBottom: 0 }}>
          Możesz usunąć zmiany przyciskiem „Resetuj scenariusz” w ustawieniach lub wyczyścić dane
          witryny w przeglądarce. Hosting może prowadzić własne logi dostępu.
        </p>
      </section>
    </Page>
  );
}
