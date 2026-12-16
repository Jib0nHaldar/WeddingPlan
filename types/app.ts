export type AppRole = "customer" | "vendor" | "admin"

export type SignUpRole = Exclude<AppRole, "admin">
