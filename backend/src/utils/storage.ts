export const resolvePublicFileUrl = (key: string): string => {
  const base = process.env.S3_PUBLIC_BASE_URL;
  if (!base) {
    return `/files/${key}`;
  }

  return `${base.replace(/\/$/, '')}/${key}`;
};