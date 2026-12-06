import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

async function renderPublicRoute(initialPath: string) {
  const queryClient = new QueryClient();
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    context: { queryClient },
  });
  await router.load();
  const view = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, ...view };
}

describe("Public website pages, responsive navigation & forms", () => {
  beforeEach(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: createMemoryStorage(),
    });
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      value: createMemoryStorage(),
    });
  });

  it("renders Home page sections and toggles the mobile hamburger menu cleanly", async () => {
    await renderPublicRoute("/");

    expect(
      await screen.findByText(/Safe, Reliable Industrial Chemical Transportation/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Built for Safe, Accountable Chemical Logistics/i)).toBeInTheDocument();

    const menuButton = screen.getByRole("button", { name: /Open navigation menu/i });
    await act(async () => {
      fireEvent.click(menuButton);
    });
    expect(
      screen.getByRole("navigation", { name: /Mobile website navigation/i }),
    ).toBeInTheDocument();

    const closeButton = screen.getByRole("button", { name: /Close navigation menu/i });
    await act(async () => {
      fireEvent.click(closeButton);
    });
    expect(
      screen.queryByRole("navigation", { name: /Mobile website navigation/i }),
    ).not.toBeInTheDocument();
  });

  it("renders About Us Mission/Vision, Services with images, Categories, and Shipments tracking", async () => {
    const about = await renderPublicRoute("/about");
    expect(await screen.findByText(/Mission, Vision & Business Objectives/i)).toBeInTheDocument();
    about.unmount();

    const services = await renderPublicRoute("/services");
    expect(await screen.findByText(/Available Transport Categories/i)).toBeInTheDocument();
    services.unmount();

    const categories = await renderPublicRoute("/categories");
    expect(await screen.findByText(/Chemical Transport & Tanker Categories/i)).toBeInTheDocument();
    categories.unmount();

    await renderPublicRoute("/shipments");
    expect(await screen.findByText(/Live Chemical Shipment Information/i)).toBeInTheDocument();

    const trackBtn = screen.getByRole("button", { name: /Track Status/i });
    await act(async () => {
      fireEvent.click(trackBtn);
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(/Please enter a Shipment Number/i);
  });

  it("validates Contact Us form and persists valid submissions", async () => {
    await renderPublicRoute("/contact");

    const submitBtn = await screen.findByRole("button", { name: /Send Message/i });
    await act(async () => {
      fireEvent.click(submitBtn);
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(/Please enter your full name/i);

    await act(async () => {
      fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: "Karthik Raja" } });
      fireEvent.change(screen.getByLabelText(/Phone Number/i), {
        target: { value: "9843012345" },
      });
      fireEvent.change(screen.getByLabelText(/Email Address/i), {
        target: { value: "karthik@chemclient.in" },
      });
      fireEvent.change(screen.getByLabelText(/Subject/i), {
        target: { value: "Caustic Soda Quote" },
      });
      fireEvent.change(screen.getByLabelText(/Message \*/i), {
        target: { value: "Need 18,000L SS-316L tanker next Tuesday." },
      });
      fireEvent.click(submitBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/Thank You for Contacting Us/i)).toBeInTheDocument();
    });
  });

  it("validates Trip Enquiry form and persists valid enquiries", async () => {
    await renderPublicRoute("/trip-enquiry");

    const submitBtn = await screen.findByRole("button", { name: /Submit Trip Enquiry/i });
    await act(async () => {
      fireEvent.click(submitBtn);
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Please complete loading company, delivery company/i,
    );

    await act(async () => {
      fireEvent.change(screen.getByLabelText(/Loading Company Name/i), {
        target: { value: "Alpha Chem Ltd" },
      });
      fireEvent.change(screen.getByLabelText(/Loading City/i), {
        target: { value: "Manali, Chennai" },
      });
      fireEvent.change(screen.getByLabelText(/Delivery Company Name/i), {
        target: { value: "Beta Mills Pvt Ltd" },
      });
      fireEvent.change(screen.getByLabelText(/Delivery City/i), {
        target: { value: "SIPCOT, Hosur" },
      });
      fireEvent.change(screen.getByLabelText(/Chemical Name/i), {
        target: { value: "Sulphuric Acid" },
      });
      fireEvent.change(screen.getByLabelText(/Quantity/i), { target: { value: "18000" } });
      fireEvent.change(screen.getByLabelText(/Contact Name/i), {
        target: { value: "R. Sundar" },
      });
      fireEvent.change(screen.getByLabelText(/Phone Number/i), {
        target: { value: "9843055566" },
      });
      fireEvent.change(screen.getByLabelText(/Work Email/i), {
        target: { value: "sundar@alphachem.in" },
      });
      fireEvent.click(submitBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/Chemical Trip Enquiry Received/i)).toBeInTheDocument();
    });
  });

  it("displays updated clickable phone and email links in header, footer, and contact page", async () => {
    await renderPublicRoute("/contact");

    const phoneLinks = await screen.findAllByRole("link", { name: "+91 7339365686" });
    expect(phoneLinks.length).toBeGreaterThanOrEqual(3);
    for (const link of phoneLinks) {
      expect(link).toHaveAttribute("href", "tel:+917339365686");
    }

    const emailLinks = screen.getAllByRole("link", { name: "kumarkanagavalli@gmail.com" });
    expect(emailLinks.length).toBeGreaterThanOrEqual(3);
    for (const link of emailLinks) {
      expect(link).toHaveAttribute("href", "mailto:kumarkanagavalli@gmail.com");
    }

    expect(screen.queryByText("+91 44 2815 6420")).not.toBeInTheDocument();
    expect(screen.queryByText("dispatch@chemlinelogistics.in")).not.toBeInTheDocument();
  });
});
