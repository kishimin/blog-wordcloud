import type { Meta, StoryObj } from "@storybook/react-vite";
import { WordDiscoveryForm } from "./word-discovery-form";

const meta = {
  title: "components/WordDiscoveryForm",
  component: WordDiscoveryForm,
} satisfies Meta<typeof WordDiscoveryForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    sources: [],
    entities: [],
    loading: false,
  },
};
