const normalize = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
const isDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const isSource = value => typeof value === "string" && value.startsWith("https://");

export function applyOrganizationMemberships(countries, organizations) {
  const seenOrganizations = new Set();
  for (const organization of organizations) {
    const { id, name, abbreviation, aliases, periods, verifiedOn, establishedOn, source, bloc } = organization;
    if (!/^[A-Z][A-Z0-9-]+$/.test(id) || seenOrganizations.has(id) || !isDate(verifiedOn) ||
      !isDate(establishedOn) || !isSource(source) || !Array.isArray(periods)) {
      throw new Error(`Invalid organization ${id}`);
    }
    seenOrganizations.add(id);
    const byCode = new Map();
    for (const { since, codes, until, source: periodSource = source } of periods) {
      const startOn = since < establishedOn ? establishedOn : since;
      if (!isDate(since) || !isSource(periodSource) || verifiedOn < startOn ||
        (until && (!isDate(until) || until <= startOn || until > verifiedOn))) {
        throw new Error(`Invalid membership period for ${id}`);
      }
      for (const code of codes) {
        if (!Object.hasOwn(countries, code) || byCode.has(code)) throw new Error(`Unknown or duplicate membership ${id}/${code}`);
        byCode.set(code, {
          id, name, abbreviation, membershipType: "member", status: until ? "historical" : "current",
          startOn, startYear: Number(startOn.slice(0, 4)),
          ...(since < startOn ? { predecessorSince: since } : {}),
          ...(until ? { endOn: until, endYear: Number(until.slice(0, 4)) } : {}),
          source: periodSource, verifiedOn
        });
      }
    }
    const labels = new Set([name, abbreviation, ...aliases].map(normalize));
    const isAlias = entry => entry?.id === id || labels.has(normalize(entry?.name || entry));
    for (const [code, country] of Object.entries(countries)) {
      const politics = country.politics;
      const existing = politics.organizations || [];
      const record = byCode.get(code);
      const originalIndex = existing.findIndex(isAlias);
      if (record || originalIndex !== -1) {
        politics.organizations = existing.filter(entry => !isAlias(entry));
        if (record) politics.organizations.splice(originalIndex < 0 ? existing.length : originalIndex, 0, record);
      }
      for (const field of bloc ? ["blocs", bloc] : []) {
        const blocs = politics.relations?.[field] || [];
        const index = blocs.findIndex(isAlias);
        if (record?.status === "current" || index !== -1) {
          const kept = blocs.filter(entry => !isAlias(entry));
          if (record?.status === "current") kept.splice(index < 0 ? kept.length : index, 0, name);
          politics.relations ||= {};
          politics.relations[field] = kept;
        }
      }
    }
  }
  return countries;
}
