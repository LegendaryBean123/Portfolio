// The interactive prompt in the home-page hero (markup in components/HeroTerminal.astro).
// Everything it offers is also available as normal links on the page, so it is never required.
import { otherTheme, setTheme } from './theme';

export interface TerminalData {
  projects: { id: string; title: string; headline: string }[];
  pages: string[];
  skills: { group: string; items: readonly string[] }[];
  experience: { title: string; org: string; dates: string }[];
  links: { resume: string; email: string; github: string; linkedin: string };
}

interface Command {
  help: string;
  /** Possible arguments, used for Tab completion. */
  args?: string[];
  run: (arg: string) => void;
}

export function startTerminal(root: HTMLElement) {
  const data: TerminalData = JSON.parse(root.dataset.terminal!);
  const output = root.querySelector<HTMLElement>('[data-output]')!;
  const form = root.querySelector('form')!;
  const input = root.querySelector('input')!;

  // Text is always added with textContent, never innerHTML, so typed input cannot inject markup.
  function print(text: string, className = 'text-muted') {
    const line = document.createElement('p');
    line.className = className;
    line.textContent = text;
    output.append(line);
    return line;
  }

  function printLink(label: string, href: string, note: string) {
    const line = print('');
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    link.className = 'text-accent underline';
    line.append(link, ` ${note}`);
  }

  function go(label: string, href: string) {
    print(`opening ${label}...`);
    location.assign(href);
  }

  const targets = [...data.projects.map((p) => p.id), ...data.pages];

  function open(arg: string) {
    if (!arg) {
      print('usage: open <name>, for example: open houston-ais');
      return;
    }
    // Exact name first, then a prefix ("open flight"), then any part of it ("open ais").
    const match =
      targets.find((t) => t === arg) ??
      targets.find((t) => t.startsWith(arg)) ??
      targets.find((t) => t.includes(arg));
    if (!match) {
      print(`open: "${arg}" not found. Try: ${targets.join(', ')}`);
      return;
    }
    go(match, data.pages.includes(match) ? `/${match}` : `/projects/${match}`);
  }

  // A Map rather than an object, so typing "constructor" is an unknown command, not a crash.
  const commands: Map<string, Command> = new Map<string, Command>([
    [
      'help',
      {
        help: 'list commands',
        run: () => commands.forEach((c, name) => print(`${name.padEnd(11)} ${c.help}`)),
      },
    ],
    [
      'projects',
      {
        help: 'list projects and their main result',
        run: () => data.projects.forEach((p) => printLink(p.id, `/projects/${p.id}`, p.headline)),
      },
    ],
    ['open', { help: 'open a project or page: open <name>', args: targets, run: open }],
    [
      'experience',
      {
        help: 'where I have worked',
        run: () => data.experience.forEach((j) => print(`${j.title}, ${j.org} (${j.dates})`)),
      },
    ],
    [
      'skills',
      {
        help: 'languages, ML and tools',
        run: () => data.skills.forEach((s) => print(`${s.group}: ${s.items.join(', ')}`)),
      },
    ],
    ['resume', { help: 'open my resume (PDF)', run: () => go('resume.pdf', data.links.resume) }],
    [
      'email',
      {
        help: 'write to me',
        run: () => {
          // Shown as well as opened: not every computer has a mail app set up.
          printLink(data.links.email, `mailto:${data.links.email}`, '');
          location.assign(`mailto:${data.links.email}`);
        },
      },
    ],
    ['github', { help: 'open my GitHub', run: () => go('GitHub', data.links.github) }],
    ['linkedin', { help: 'open my LinkedIn', run: () => go('LinkedIn', data.links.linkedin) }],
    [
      'theme',
      {
        help: 'switch theme: theme [light|dark]',
        args: ['light', 'dark'],
        run: (arg) => {
          if (arg && arg !== 'light' && arg !== 'dark') {
            print('usage: theme [light|dark]');
            return;
          }
          const next = arg === 'light' || arg === 'dark' ? arg : otherTheme();
          setTheme(next);
          print(`theme set to ${next}`);
        },
      },
    ],
    ['clear', { help: 'clear the output', run: () => output.replaceChildren() }],
  ]);

  const history: string[] = [];
  let historyIndex = 0;

  function execute(raw: string) {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    historyIndex = history.length;

    const echo = print(`$ ${line}`, 'text-fg');
    const [name, ...rest] = line.toLowerCase().split(/\s+/);
    const command = commands.get(name);
    if (command) command.run(rest.join(' '));
    else print(`${name}: command not found. Type help to see what works.`);

    // Put the command just run at the top of the box, so long output is read from its start.
    output.scrollTop += echo.getBoundingClientRect().top - output.getBoundingClientRect().top;
  }

  /** The full command the current text could become, or undefined if there is nothing to add. */
  function complete(text: string) {
    if (!text.trim()) return undefined;
    const lower = text.toLowerCase();
    const options = [...commands].flatMap(([name, c]) => [
      name,
      ...(c.args ?? []).map((a) => `${name} ${a}`),
    ]);
    return options.find((o) => o.startsWith(lower) && o !== lower);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const line = input.value;
    input.value = '';
    execute(line);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      // Only take over Tab when it completes something. Otherwise it moves focus as usual, so
      // keyboard users are never stuck in the box.
      const completed = complete(input.value);
      if (completed) {
        e.preventDefault();
        input.value = completed;
      }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const step = e.key === 'ArrowUp' ? -1 : 1;
      historyIndex = Math.min(Math.max(historyIndex + step, 0), history.length);
      input.value = history[historyIndex] ?? '';
    }
  });

  // Buttons run a command without focusing the input, so phones do not pop up the keyboard.
  root.querySelectorAll<HTMLButtonElement>('[data-command]').forEach((button) => {
    button.addEventListener('click', () => execute(button.dataset.command!));
  });
}
