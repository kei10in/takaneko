export const EventIcsDirectory = "ics";

export const eventIcsFile = (slug: string) => {
  const filename = `${slug}.ics`;
  return {
    filename,
    href: `/${EventIcsDirectory}/${encodeURIComponent(filename)}`,
  };
};
