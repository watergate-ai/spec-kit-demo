import type { Category } from '../budget/expense';

/** All Polish copy for the tracker screen (FR-001). */
export const text = {
  pageTitle: 'Budżet studenta',
  summary: {
    heading: 'Podsumowanie',
    budget: 'Budżet',
    spent: 'Wydano',
    remaining: 'Pozostało',
    noBudgetTitle: 'Nie ustawiono budżetu',
    noBudgetDescription: 'Ustaw miesięczny budżet, aby zobaczyć, ile pieniędzy zostało.',
    overspent: 'Przekroczono budżet',
  },
  budgetForm: {
    heading: 'Budżet miesięczny',
    label: 'Kwota budżetu (zł)',
    set: 'Ustaw budżet',
    change: 'Zmień budżet',
  },
  expenseForm: {
    heading: 'Dodaj wydatek',
    description: 'Opis',
    amount: 'Kwota (zł)',
    date: 'Data',
    category: 'Kategoria',
    submit: 'Dodaj wydatek',
  },
  list: {
    heading: 'Wydatki w tym miesiącu',
    emptyTitle: 'Brak wydatków w tym miesiącu',
    emptyDescription: 'Dodaj pierwszy wydatek w formularzu powyżej.',
    delete: 'Usuń',
    deleteLabel: (description: string, amount: string, date: string) =>
      `Usuń wydatek: ${description}, ${amount}, ${date}`,
  },
  breakdown: {
    heading: 'Wydatki według kategorii',
    emptyTitle: 'Brak danych do podziału',
    emptyDescription: 'Podział na kategorie pojawi się po dodaniu wydatków.',
  },
  categories: {
    food: 'Jedzenie',
    transport: 'Transport',
    education: 'Edukacja',
    other: 'Inne',
  } satisfies Record<Category, string>,
  notices: {
    corrupt: 'Zapisanych danych nie udało się odczytać. Zaczynasz od nowa.',
    unavailable: 'Pamięć przeglądarki jest niedostępna. Dane nie zostaną zapisane.',
    saveFailed: 'Nie udało się zapisać danych. Zmiany znikną po odświeżeniu strony.',
  },
  errors: {
    amount: {
      empty: 'Podaj kwotę.',
      notPositive: 'Kwota musi być większa od zera.',
      notNumber: 'Wpisz liczbę, np. 25,50.',
      tooPrecise: 'Kwota może mieć najwyżej dwa miejsca po przecinku.',
      tooLarge: 'Kwota nie może przekraczać 1 000 000 zł.',
    },
    description: {
      empty: 'Podaj opis wydatku.',
      tooLong: 'Opis może mieć najwyżej 100 znaków.',
    },
    date: {
      invalid: 'Podaj poprawną datę.',
      future: 'Data nie może być późniejsza niż dzisiaj.',
      otherMonth: 'Data musi przypadać w bieżącym miesiącu.',
    },
    category: { invalid: 'Wybierz kategorię.' },
  },
} as const;
