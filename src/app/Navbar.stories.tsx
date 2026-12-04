import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import NavbarC, { MobileMenu } from './NavbarC';

const meta = {
  title: 'Navbar/Navbar',
  component: NavbarC,
  parameters: { themeWrapper: false },
  decorators: [(Story) => <div style={{ minHeight: 420, background: 'var(--color-surface-page)' }}><Story /></div>],
} satisfies Meta<typeof NavbarC>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const DropdownOpen: Story = {
  name: 'Dropdown open (Leistungen)',
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Leistungen' }));
    await expect(c.getByText('Notfallreparaturen')).toBeInTheDocument();
  },
};

export const MobileMenuOpen: StoryObj<typeof MobileMenu> = {
  name: 'Mobile menu',
  render: () => <MobileMenu onClose={() => {}} />,
};
