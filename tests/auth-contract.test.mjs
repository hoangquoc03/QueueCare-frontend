import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const testsDirectory = path.dirname(fileURLToPath(import.meta.url));

async function loadTypeScriptModule(relativePath) {
  const filePath = path.join(testsDirectory, "..", relativePath);
  const source = readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(
    outputText,
  ).toString("base64")}`;
  return import(moduleUrl);
}

const { validateRegistration } = await loadTypeScriptModule(
  "src/lib/auth/register-validation.ts",
);
const { buildPatientRegistrationPayload } = await loadTypeScriptModule(
  "src/lib/auth/registration-payload.ts",
);
const { canAccessRole, getAuthenticatedLandingPath } =
  await loadTypeScriptModule("src/lib/auth/authz.ts");

const validRegistration = {
  fullName: "Test User",
  email: "test.user@queuecare.vn",
  phone: "0900000001",
  password: "example-password",
  confirmPassword: "example-password",
  acceptedTerms: true,
};

test("validates required fields and backend registration constraints", () => {
  const errors = validateRegistration({
    ...validRegistration,
    fullName: " ",
    email: "not-an-email",
    phone: "1".repeat(31),
    password: "short",
    confirmPassword: "different",
    acceptedTerms: false,
  });

  assert.equal(errors.fullName, "Họ và tên là bắt buộc.");
  assert.equal(errors.email, "Email không đúng định dạng.");
  assert.equal(errors.phone, "Số điện thoại không được vượt quá 30 ký tự.");
  assert.equal(errors.password, "Mật khẩu phải từ 10 đến 72 ký tự.");
  assert.equal(errors.confirmPassword, "Hai mật khẩu không trùng nhau.");
  assert.match(errors.acceptedTerms, /đồng ý/);
});

test("rejects missing required registration values", () => {
  const errors = validateRegistration({
    ...validRegistration,
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
  });

  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.password);
  assert.ok(errors.confirmPassword);
  assert.ok(errors.acceptedTerms);
  assert.equal(errors.phone, undefined);
});

test("accepts backend-valid password lengths and optional phone formats", () => {
  for (const password of ["1".repeat(10), "1".repeat(72)]) {
    assert.deepEqual(
      validateRegistration({
        ...validRegistration,
        phone: "phone allowed by backend",
        password,
        confirmPassword: password,
      }),
      {},
    );
  }
});

test("registration payload contains only the backend DTO fields", () => {
  const payload = buildPatientRegistrationPayload({
    email: " TEST.USER@QUEUECARE.VN ",
    password: " example-password ",
    fullName: " Test User ",
    phone: " 0900000001 ",
    confirmPassword: "should-not-be-sent",
    acceptedTerms: true,
    roles: ["ROLE_ADMIN"],
  });

  assert.deepEqual(payload, {
    email: "test.user@queuecare.vn",
    password: " example-password ",
    fullName: "Test User",
    phone: "0900000001",
  });
  assert.deepEqual(Object.keys(payload), [
    "email",
    "password",
    "fullName",
    "phone",
  ]);
});

test("routes users and scoped admins only to their authorized portal", () => {
  const user = {
    status: "ACTIVE",
    roles: ["ROLE_USER"],
    adminScope: null,
  };
  assert.equal(
    getAuthenticatedLandingPath(user),
    "/patient-portal/hospitals",
  );
  assert.equal(canAccessRole(user, "ROLE_USER"), true);
  assert.equal(canAccessRole(user, "ROLE_ADMIN"), false);

  for (const adminScope of ["SYSTEM", "ORGANIZATION", "FACILITY"]) {
    const admin = {
      status: "ACTIVE",
      roles: ["ROLE_ADMIN"],
      adminScope,
    };
    assert.equal(getAuthenticatedLandingPath(admin), "/dashboard");
    assert.equal(canAccessRole(admin, "ROLE_ADMIN"), true);
    assert.equal(canAccessRole(admin, "ROLE_USER"), false);
  }

  assert.equal(
    getAuthenticatedLandingPath({
      status: "ACTIVE",
      roles: ["ROLE_ADMIN"],
      adminScope: null,
    }),
    null,
  );
  assert.equal(
    canAccessRole(
      { status: "INACTIVE", roles: ["ROLE_USER"], adminScope: null },
      "ROLE_USER",
    ),
    false,
  );
});
