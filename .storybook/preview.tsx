import type { Preview } from '@storybook/react-vite';
import '../src/styles/index.css';

// Theme switch in the toolbar: puts the shadcn components into light or dark mode (.dark).
const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'shadcn theme',
      toolbar: { title: 'Theme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, ctx) =>
      ctx.parameters.themeWrapper === false ? (
        <Story />
      ) : (
        <div className={`${ctx.globals.theme === 'dark' ? 'dark' : ''}`}>
          <div className="bg-background text-foreground p-6">
            <Story />
          </div>
        </div>
      ),
  ],
  parameters: { layout: 'fullscreen', a11y: { test: 'error' } },
};

export default preview;
