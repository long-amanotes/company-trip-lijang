import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import "@/i18n";
import { PostComposer } from "@/modules/posts/components/PostComposer";

const mockUseGetIdentity = vi.fn();
const mockMutateAsync = vi.fn();

vi.mock("@refinedev/core", () => ({
  useGetIdentity: () => mockUseGetIdentity(),
}));

vi.mock("@/modules/posts/hooks/usePosts", () => ({
  usePostFeedMutations: () => ({
    createFeedPostMutation: {
      isPending: false,
      mutateAsync: (...args: unknown[]) => mockMutateAsync(...args),
    },
  }),
}));

describe("PostComposer", () => {
  beforeEach(() => {
    mockUseGetIdentity.mockReset();
    mockMutateAsync.mockReset();

    mockUseGetIdentity.mockReturnValue({
      data: {
        avatarUrl: null,
        displayName: "Long Nguyen",
        email: "long@example.com",
        id: "user-1",
        role: "user",
      },
    });
  });

  it("starts as a compact threads-like entry point and expands on interaction", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <PostComposer />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: "Start a thread..." })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Start a thread...")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Start a thread..." }));

    expect(screen.getByPlaceholderText("Start a thread...")).toBeInTheDocument();
    expect(screen.getByText("Anyone on this trip can reply")).toBeInTheDocument();
  });

  it("keeps post disabled until there is content and resets when cancelled", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <PostComposer />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Start a thread..." }));

    const postButton = screen.getByRole("button", { name: "Post" });
    expect(postButton).toBeDisabled();

    await user.type(screen.getByPlaceholderText("Start a thread..."), "Sharing a quick trip update");
    expect(postButton).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByPlaceholderText("Start a thread...")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start a thread..." })).toBeInTheDocument();
  });
});
