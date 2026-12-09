function isProjectOwner(user) {
  const ownerEmail = process.env.PROJECT_OWNER_EMAIL;
  return Boolean(
    ownerEmail &&
      typeof user?.email === "string" &&
      user.email.trim().toLowerCase() === ownerEmail.trim().toLowerCase(),
  );
}

module.exports = isProjectOwner;
