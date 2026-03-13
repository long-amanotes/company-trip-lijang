import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";

describe("AdminDrawer", () => {
  it("locks body scroll while open and restores it on unmount", () => {
    const onClose = vi.fn();

    const { unmount } = render(
      <AdminDrawer open onClose={onClose} title="Drawer">
        <button type="button">Primary action</button>
      </AdminDrawer>
    );

    expect(document.body.style.overflow).toBe("hidden");

    unmount();

    expect(document.body.style.overflow).toBe("");
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <AdminDrawer open onClose={onClose} title="Drawer">
        <button type="button">Primary action</button>
      </AdminDrawer>
    );

    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("only allows overlay dismiss for detail surfaces by default", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { rerender } = render(
      <AdminDrawer open onClose={onClose} title="Edit drawer" variant="edit">
        <button type="button">Primary action</button>
      </AdminDrawer>
    );

    await user.click(screen.getByTestId("admin-drawer-overlay"));
    expect(onClose).not.toHaveBeenCalled();

    rerender(
      <AdminDrawer open onClose={onClose} title="Detail drawer" variant="detail">
        <button type="button">Primary action</button>
      </AdminDrawer>
    );

    await user.click(screen.getByTestId("admin-drawer-overlay"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("keeps keyboard focus trapped inside the dialog", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <AdminDrawer open onClose={onClose} title="Drawer">
        <button type="button">Primary action</button>
        <button type="button">Secondary action</button>
      </AdminDrawer>
    );

    const closeButton = screen.getByRole("button", { name: /close dialog/i });
    const secondaryButton = screen.getByRole("button", { name: "Secondary action" });

    await waitFor(() => {
      expect(closeButton).toHaveFocus();
    });

    await user.tab({ shift: true });
    expect(secondaryButton).toHaveFocus();

    secondaryButton.focus();
    await user.tab();
    expect(closeButton).toHaveFocus();
  });
});
