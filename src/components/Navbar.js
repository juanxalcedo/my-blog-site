import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useState } from "react";
import { useRouter } from "next/router";
import { FiShoppingCart, FiSliders } from "react-icons/fi";
import { TopNav, TopNavHeading, TopNavItem } from "@astryxdesign/core/TopNav";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Badge } from "@astryxdesign/core/Badge";

const GENRES = [
  { label: "House", value: "House" },
  { label: "Techno", value: "Techno" },
  { label: "Tech House", value: "Tech House" },
  { label: "Drum & Bass", value: "Drum & Bass" },
];

export default function Navbar() {
  const { cart } = useCart();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Unchanged: search goes to /shop?search=...
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
      setMobileSearchOpen(false);
    }
  };

  // Highlight the genre (or "All") the shop page is currently showing.
  const onShop = router.pathname === "/shop";
  const currentGenre = onShop ? router.query.genre : undefined;

  // The search box + button. A real <form> so Enter submits it.
  const searchForm = (isMobile) => (
    <form onSubmit={handleSearch}>
      <HStack gap={2} vAlign="end">
        <TextInput
          label="Search records"
          isLabelHidden
          type="search"
          startIcon="search"
          placeholder="Search vinyl..."
          value={searchQuery}
          onChange={setSearchQuery}
          hasAutoFocus={isMobile}
          width={isMobile ? "100%" : 280}
        />
        <Button type="submit" label="Search" />
      </HStack>
    </form>
  );

  // "All" + one link per genre.
  const genreLinks = (onPick) => (
    <>
      <TopNavItem
        label="All"
        href="/shop"
        isSelected={onShop && !currentGenre}
        onClick={onPick}
      />
      {GENRES.map((genre) => (
        <TopNavItem
          key={genre.label}
          label={genre.label}
          href={`/shop?genre=${encodeURIComponent(genre.value)}`}
          isSelected={currentGenre === genre.value}
          onClick={onPick}
        />
      ))}
    </>
  );

  const cartButton = (
    <Button
      label="Cart"
      variant="ghost"
      href="/cart"
      icon={<Icon icon={FiShoppingCart} size="sm" />}
      endContent={cartCount > 0 ? <Badge label={cartCount} /> : undefined}
    />
  );

  return (
    // sticky top-0 z-50: the header stays at the top while scrolling.
    // bg-page: the theme's page color (see globals.css), so content doesn't
    // show through the sticky header, and pages not yet migrated get a black bar.
    <VStack gap={0} className="sticky top-0 z-50 bg-page">
      <TopNav
        label="Main navigation"
        heading={
          <TopNavHeading
            headingHref="/"
            logoLabel="3K Records home"
            logo={
              <Image
                src="/images/3Kheader-nav.png"
                alt=""
                width={480}
                height={229}
                priority
                // Hover: grows to 110% smoothly. motion-safe: skipped for
                // visitors who turned on "reduce motion" on their device.
                className="h-12 w-auto motion-safe:transition-transform motion-safe:hover:scale-110"
              />
            }
          />
        }
        centerContent={
          // Desktop only: search in the middle of the bar.
          <HStack className="hidden sm:flex">{searchForm(false)}</HStack>
        }
        endContent={
          <>
            {/* Desktop: text links + cart */}
            <HStack gap={1} vAlign="center" className="hidden sm:flex">
              <TopNavItem label="Account" href="/account/orders" />
              <TopNavItem label="Login" href="/login" />
              {cartButton}
            </HStack>

            {/* Phone: icons that open the search / genre panels below */}
            <HStack gap={1} vAlign="center" className="flex sm:hidden">
              <IconButton
                label="Search"
                variant="ghost"
                icon={<Icon icon="search" size="sm" />}
                onClick={() => {
                  setMobileSearchOpen(!mobileSearchOpen);
                  setMobileFiltersOpen(false);
                }}
              />
              <IconButton
                label="Genres"
                variant="ghost"
                icon={<Icon icon={FiSliders} size="sm" />}
                onClick={() => {
                  setMobileFiltersOpen(!mobileFiltersOpen);
                  setMobileSearchOpen(false);
                }}
              />
              <TopNavItem label="Login" href="/login" />
              {cartButton}
            </HStack>
          </>
        }
      />

      {/* Desktop: genre row under the bar */}
      <HStack gap={2} hAlign="center" paddingBlockEnd={2} className="hidden sm:flex">
        {genreLinks()}
      </HStack>

      {/* Phone: search panel */}
      {mobileSearchOpen && (
        <VStack paddingInline={4} paddingBlockEnd={3} className="sm:hidden">
          {searchForm(true)}
        </VStack>
      )}

      {/* Phone: genre panel */}
      {mobileFiltersOpen && (
        <HStack gap={1} wrap="wrap" paddingInline={4} paddingBlockEnd={3} className="sm:hidden">
          {genreLinks(() => setMobileFiltersOpen(false))}
        </HStack>
      )}
    </VStack>
  );
}
