// Design preview: realistic screens composed from the real @goalz/ui components,
// with sample data. Not the app itself (that's Milestone 3). Built with
// `pnpm --filter @goalz/ui build-preview`.
import { createI18n, getDirection, I18nextProvider, useTranslation } from '@goalz/i18n';
import { LIFE_AREA_KEYS, type AgeMode, type LifeAreaKey } from '@goalz/tokens';
import { Check, Plus } from 'lucide-react-native';
import { StrictMode, useMemo, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ScrollView, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  Icon,
  IconButton,
  Input,
  ProgressBar,
  ProgressRing,
  Sheet,
  Text,
  ThemeProvider,
  areaIcons,
  useTheme,
} from '../src';

type Scheme = 'light' | 'dark';

interface Habit {
  id: string;
  area: LifeAreaKey;
  title: string;
  detail: string;
  done: boolean;
}

interface TargetGoal {
  id: string;
  area: LifeAreaKey;
  title: string;
  current: number;
  target: number;
  unit: 'AUD' | 'books' | 'km';
}

const INITIAL_HABITS: Habit[] = [
  { id: 'h1', area: 'health', title: 'Drink 8 glasses of water', detail: 'Every day', done: true },
  {
    id: 'h2',
    area: 'mindfulness',
    title: 'Meditate for 10 minutes',
    detail: 'Every morning',
    done: true,
  },
  { id: 'h3', area: 'fitness', title: 'Walk 10,000 steps', detail: 'Every day', done: false },
  { id: 'h4', area: 'family', title: 'Family dinner', detail: '3 times a week', done: true },
  {
    id: 'h5',
    area: 'education',
    title: 'Practise Spanish',
    detail: '15 minutes a day',
    done: false,
  },
];

const INITIAL_GOALS: TargetGoal[] = [
  {
    id: 'g1',
    area: 'financial',
    title: 'Build an emergency fund',
    current: 4200,
    target: 10000,
    unit: 'AUD',
  },
  {
    id: 'g2',
    area: 'education',
    title: 'Read 20 books this year',
    current: 13,
    target: 20,
    unit: 'books',
  },
  {
    id: 'g3',
    area: 'fitness',
    title: 'Run 5 km without stopping',
    current: 3.5,
    target: 5,
    unit: 'km',
  },
  {
    id: 'g4',
    area: 'career',
    title: 'Earn my AWS certification',
    current: 2,
    target: 4,
    unit: 'books',
  },
];

function useFormat() {
  const { i18n } = useTranslation();
  return (goal: TargetGoal, value: number) => {
    if (goal.unit === 'AUD') {
      return new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'AUD',
        maximumFractionDigits: 0,
      }).format(value);
    }
    if (goal.unit === 'km') return `${value} km`;
    return String(value);
  };
}

function valueText(goal: TargetGoal, fmt: ReturnType<typeof useFormat>) {
  if (goal.id === 'g4') return `${goal.current} of ${goal.target} steps`;
  return `${fmt(goal, goal.current)} of ${fmt(goal, goal.target)}${goal.unit === 'books' ? ' books' : ''}`;
}

/** One phone-sized screen with its own themed background. */
function Phone({ label, children }: { label: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <figure className="phone">
      <figcaption>{label}</figcaption>
      <div className="phone-body" style={{ background: colors.bg }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>{children}</ScrollView>
      </div>
    </figure>
  );
}

function AreaBadge({ area }: { area: LifeAreaKey }) {
  const { areas, radius } = useTheme();
  return (
    <View style={{ backgroundColor: areas[area].bg, borderRadius: radius.md, padding: 10 }}>
      <Icon icon={areaIcons[area]} color={areas[area].fg} size={22} />
    </View>
  );
}

function Onboarding() {
  const { t } = useTranslation();
  const { areas, modeConfig } = useTheme();
  const [picked, setPicked] = useState<LifeAreaKey[]>(['health', 'financial', 'fitness']);
  const keys = modeConfig.maxNavItems <= 3 ? LIFE_AREA_KEYS.slice(0, 8) : LIFE_AREA_KEYS;
  return (
    <Phone label="Onboarding: pick life areas">
      <Text variant="h2">Which parts of life matter most right now?</Text>
      <Text color="textMuted">Pick two or three. You can change this any time.</Text>
      <View role="group" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {keys.map((key) => (
          <Chip
            key={key}
            label={t(`area.${key}`)}
            icon={areaIcons[key]}
            tone={areas[key]}
            selected={picked.includes(key)}
            onPress={() =>
              setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]))
            }
          />
        ))}
      </View>
      <Button
        label={`${t('action.next')} (${picked.length})`}
        fullWidth
        disabled={picked.length === 0}
      />
    </Phone>
  );
}

function Today({ mode }: { mode: AgeMode }) {
  const { t } = useTranslation();
  const { areas, space } = useTheme();
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const done = habits.filter((h) => h.done).length;

  return (
    <Phone label="Today">
      <View style={{ gap: 4 }}>
        <Text variant="caption" color="textMuted">
          Wednesday 26 November
        </Text>
        <Text variant="h1">Good morning, Sam</Text>
        <Text color="textMuted">{t('encourage.pickUp', { context: mode as string })}</Text>
      </View>
      <View style={{ alignItems: 'center', paddingVertical: space[2] }}>
        <ProgressRing value={done / habits.length} label="Today's habits" size="lg">
          <Text variant="h2" aria-hidden>
            {done}/{habits.length}
          </Text>
          <Text variant="caption" color="textMuted" aria-hidden>
            done today
          </Text>
        </ProgressRing>
      </View>
      {habits.map((h) => (
        <Card
          key={h.id}
          accent={areas[h.area].fg}
          onPress={() =>
            setHabits((all) => all.map((x) => (x.id === h.id ? { ...x, done: !x.done } : x)))
          }
          accessibilityLabel={`${h.title}, ${h.detail}, ${h.done ? 'done' : 'not done yet'}`}
          accessibilityHint="Double tap to log"
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <AreaBadge area={h.area} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="bodyStrong">{h.title}</Text>
              <Text variant="caption" color="textMuted">
                {h.detail}
              </Text>
            </View>
            <CheckMark done={h.done} tint={areas[h.area].fg} />
          </View>
        </Card>
      ))}
    </Phone>
  );
}

function CheckMark({ done, tint }: { done: boolean; tint: string }) {
  const { colors } = useTheme();
  return (
    <View
      aria-hidden
      style={{
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: done ? tint : colors.borderStrong,
        backgroundColor: done ? tint : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {done ? <Icon icon={Check} size={18} color={colors.surface} /> : null}
    </View>
  );
}

function Goals({ goals, onLog }: { goals: TargetGoal[]; onLog: (g: TargetGoal) => void }) {
  const { t } = useTranslation();
  const { areas } = useTheme();
  const fmt = useFormat();
  return (
    <Phone label="Goals">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="h1">Goals</Text>
        <IconButton icon={Plus} label="Add goal" />
      </View>
      {goals.map((g) => (
        <Card key={g.id}>
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <AreaBadge area={g.area} />
              <View style={{ flex: 1 }}>
                <Text variant="caption" tint={areas[g.area].fg}>
                  {t(`area.${g.area}`)}
                </Text>
                <Text variant="bodyStrong">{g.title}</Text>
              </View>
            </View>
            <ProgressBar
              value={g.current / g.target}
              label={g.title}
              hideLabel
              color={areas[g.area].fg}
            />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <Text variant="label" color="textMuted" style={{ flexShrink: 1 }}>
                {valueText(g, fmt)}
              </Text>
              <Button label={t('action.log')} variant="secondary" onPress={() => onLog(g)} />
            </View>
            {g.area === 'financial' ? (
              <Text variant="caption" color="textMuted">
                {t('disclaimer.financial')}
              </Text>
            ) : null}
          </View>
        </Card>
      ))}
    </Phone>
  );
}

function LogSheet({
  goal,
  onClose,
  onSave,
}: {
  goal: TargetGoal | null;
  onClose: () => void;
  onSave: (goal: TargetGoal, amount: number) => void;
}) {
  const { t } = useTranslation();
  const fmt = useFormat();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | undefined>();
  if (!goal) return null;
  const save = () => {
    const n = Number(amount.replace(/[$,\s]/g, ''));
    if (!amount || !Number.isFinite(n) || n <= 0) {
      setError('Enter an amount above zero');
      return;
    }
    onSave(goal, n);
    setAmount('');
    setError(undefined);
  };
  return (
    <Sheet
      visible
      title={goal.title}
      onClose={() => {
        setError(undefined);
        onClose();
      }}
      footer={<Button label={t('action.save')} fullWidth onPress={save} />}
    >
      <Text color="textMuted">{valueText(goal, fmt)}</Text>
      <Input
        label={goal.unit === 'AUD' ? 'Amount added (AUD)' : `Amount (${goal.unit})`}
        hint="Logged for today. You can backdate it later."
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
        error={error}
        onSubmitEditing={save}
      />
      <Input label="Note" optional multiline />
    </Sheet>
  );
}

function Screens({ mode }: { mode: AgeMode }) {
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [logging, setLogging] = useState<TargetGoal | null>(null);
  return (
    <>
      <Onboarding />
      <Today mode={mode} />
      <Goals goals={goals} onLog={setLogging} />
      <LogSheet
        goal={logging}
        onClose={() => setLogging(null)}
        onSave={(goal, amount) => {
          setGoals((all) =>
            all.map((g) =>
              g.id === goal.id ? { ...g, current: Math.min(g.target, g.current + amount) } : g,
            ),
          );
          setLogging(null);
        }}
      />
    </>
  );
}

const MODES: { value: AgeMode; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'teen', label: 'Teen' },
  { value: 'working', label: 'Working' },
  { value: 'simple', label: 'Simple (Senior)' },
];

function prefersDark() {
  try {
    const set = document.documentElement.dataset.theme;
    if (set === 'dark' || set === 'light') return set === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function Segmented<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="seg">
      <legend>{legend}</legend>
      <div className="seg-options">
        {options.map((o) => (
          <label key={o.value} className={o.value === value ? 'on' : undefined}>
            <input
              type="radio"
              name={name}
              id={`${name}-${o.value}`}
              value={o.value}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function App() {
  const [scheme, setScheme] = useState<Scheme>(prefersDark() ? 'dark' : 'light');
  const [mode, setMode] = useState<AgeMode>('standard');
  const [locale, setLocale] = useState<'en-AU' | 'ar-XB'>('en-AU');
  const i18n = useMemo(() => createI18n({ locale, includePseudo: true }), [locale]);
  const direction = getDirection(locale);

  return (
    <>
      <div className="controls" role="toolbar" aria-label="Preview settings">
        <Segmented
          name="scheme"
          legend="Theme"
          value={scheme}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
          onChange={setScheme}
        />
        <Segmented name="mode" legend="Age mode" value={mode} options={MODES} onChange={setMode} />
        <Segmented
          name="locale"
          legend="Layout"
          value={locale}
          options={[
            { value: 'en-AU', label: 'Left to right' },
            { value: 'ar-XB', label: 'Right to left' },
          ]}
          onChange={setLocale}
        />
      </div>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider colorScheme={scheme} mode={mode} direction={direction}>
          <div className="screens" dir={direction} key={`${mode}-${locale}`}>
            <Screens mode={mode} />
          </div>
        </ThemeProvider>
      </I18nextProvider>
    </>
  );
}

const root = document.getElementById('preview-root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
