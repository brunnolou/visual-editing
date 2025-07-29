import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-6", className)}
      {...props}
      data-dessn-type="div"
      data-dessn-id="src/components/login-form.tsx:18:4"
    >
      <Card
        data-dessn-type="component"
        data-dessn-id="src/components/login-form.tsx:24:6"
        data-dessn-component-name="Card"
        data-dessn-component-props={
          '[{"name":"className","type":"string","isOptional":true,"selectedValue":""}]'
        }
        data-dessn-source="src/components/ui/card.tsx"
        className="flex"
        data-dessn-simple-class="true"
      >
        <CardHeader
          className="text-center"
          data-dessn-type="component"
          data-dessn-id="src/components/login-form.tsx:35:8"
          data-dessn-component-name="CardHeader"
          data-dessn-simple-class="true"
          data-dessn-component-props={
            '[{"name":"className","type":"string","isOptional":true,"selectedValue":"text-center"}]'
          }
          data-dessn-source="src/components/ui/card.tsx"
        >
          <CardTitle
            className="text-xl"
            data-dessn-type="text"
            data-dessn-id="src/components/login-form.tsx:46:10"
            data-dessn-component-name="CardTitle"
            data-dessn-simple-class="true"
            data-dessn-component-props={
              '[{"name":"className","type":"string","isOptional":true,"selectedValue":"text-xl"}]'
            }
            data-dessn-source="src/components/ui/card.tsx"
          >
            Welcome back
          </CardTitle>
          <CardDescription
            data-dessn-type="text"
            data-dessn-id="src/components/login-form.tsx:59:10"
            data-dessn-component-name="CardDescription"
            data-dessn-component-props={
              '[{"name":"className","type":"string","isOptional":true,"selectedValue":""}]'
            }
            data-dessn-source="src/components/ui/card.tsx"
            className=""
            data-dessn-simple-class="true"
          >
            Login with your Apple or Google account
          </CardDescription>
        </CardHeader>
        <CardContent
          data-dessn-type="component"
          data-dessn-id="src/components/login-form.tsx:73:8"
          data-dessn-component-name="CardContent"
          data-dessn-component-props={
            '[{"name":"className","type":"string","isOptional":true}]'
          }
          data-dessn-source="src/components/ui/card.tsx"
          data-dessn-simple-class="true"
        >
          <form
            data-dessn-type="div"
            data-dessn-id="src/components/login-form.tsx:83:10"
            data-dessn-simple-class="true"
          >
            <div
              className="grid flex gap-6"
              data-dessn-type="div"
              data-dessn-id="src/components/login-form.tsx:88:12"
              data-dessn-simple-class="true"
            >
              <div
                className="flex flex-col gap-4"
                data-dessn-type="div"
                data-dessn-id="src/components/login-form.tsx:94:14"
                data-dessn-simple-class="true"
              >
                <Button
                  variant="outline"
                  className="flex-1"
                  data-dessn-type="component"
                  data-dessn-id="src/components/login-form.tsx:100:16"
                  data-dessn-component-name="Button"
                  data-dessn-simple-class="true"
                  data-dessn-component-props={
                    '[{"name":"variant","type":"string","possibleValues":["default","destructive","outline","secondary","ghost","link"],"isOptional":true,"defaultValue":"default","selectedValue":"outline"},{"name":"size","type":"string","possibleValues":["default","sm","lg","icon"],"isOptional":true,"defaultValue":"default"}]'
                  }
                  data-dessn-source="src/components/ui/button.tsx"
                >
                  <svg
                    role="presentation"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    data-dessn-type="div"
                    data-dessn-id="src/components/login-form.tsx:112:18"
                    data-dessn-simple-class="true"
                  >
                    <path
                      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
                      fill="currentColor"
                      data-dessn-type="div"
                      data-dessn-id="src/components/login-form.tsx:120:20"
                      data-dessn-simple-class="true"
                    />
                  </svg>
                  Login with Apple
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  data-dessn-type="component"
                  data-dessn-id="src/components/login-form.tsx:130:16"
                  data-dessn-component-name="Button"
                  data-dessn-simple-class="true"
                  data-dessn-component-props={
                    '[{"name":"variant","type":"string","possibleValues":["default","destructive","outline","secondary","ghost","link"],"isOptional":true,"defaultValue":"default","selectedValue":"outline"},{"name":"size","type":"string","possibleValues":["default","sm","lg","icon"],"isOptional":true,"defaultValue":"default"}]'
                  }
                  data-dessn-source="src/components/ui/button.tsx"
                >
                  <svg
                    role="presentation"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    data-dessn-type="div"
                    data-dessn-id="src/components/login-form.tsx:142:18"
                    data-dessn-simple-class="true"
                  >
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                      data-dessn-type="div"
                      data-dessn-id="src/components/login-form.tsx:150:20"
                      data-dessn-simple-class="true"
                    />
                  </svg>
                  Login with Google
                </Button>
              </div>
              <div
                className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t"
                data-dessn-type="div"
                data-dessn-id="src/components/login-form.tsx:161:14"
                data-dessn-simple-class="true"
              >
                <span
                  className="bg-card text-muted-foreground relative z-10 px-2"
                  data-dessn-type="text"
                  data-dessn-id="src/components/login-form.tsx:167:16"
                  data-dessn-simple-class="true"
                >
                  Or continue with
                </span>
              </div>
              <div
                className="grid gap-6"
                data-dessn-type="div"
                data-dessn-id="src/components/login-form.tsx:176:14"
                data-dessn-simple-class="true"
              >
                <div
                  className="grid gap-3"
                  data-dessn-type="div"
                  data-dessn-id="src/components/login-form.tsx:182:16"
                  data-dessn-simple-class="true"
                >
                  <Label
                    htmlFor="foo"
                    data-dessn-type="text"
                    data-dessn-id="src/components/login-form.tsx:188:18"
                    data-dessn-component-name="Label"
                    data-dessn-source="src/components/ui/label.tsx"
                    data-dessn-simple-class="true"
                  >
                    Email
                  </Label>
                  <Input
                    id="foo"
                    type="foo"
                    placeholder="m@example.com"
                    required
                    data-dessn-type="component"
                    data-dessn-id="src/components/login-form.tsx:198:18"
                    data-dessn-component-name="Input"
                    data-dessn-component-props={
                      '[{"name":"accept","type":"string","isOptional":true},{"name":"alt","type":"string","isOptional":true},{"name":"capture","type":"boolean | \\"user\\" | \\"environment\\"","isOptional":true},{"name":"checked","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"height","type":"string | number","isOptional":true},{"name":"list","type":"string","isOptional":true},{"name":"max","type":"string | number","isOptional":true},{"name":"maxLength","type":"number","isOptional":true},{"name":"min","type":"string | number","isOptional":true},{"name":"minLength","type":"number","isOptional":true},{"name":"multiple","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"pattern","type":"string","isOptional":true},{"name":"placeholder","type":"string","isOptional":true,"selectedValue":"m@example.com"},{"name":"readOnly","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"required","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"size","type":"number","isOptional":true},{"name":"src","type":"string","isOptional":true},{"name":"step","type":"string | number","isOptional":true},{"name":"width","type":"string | number","isOptional":true}]'
                    }
                    data-dessn-source="src/components/ui/input.tsx"
                    data-dessn-simple-class="true"
                  />
                </div>
                <div
                  className="grid gap-3"
                  data-dessn-type="div"
                  data-dessn-id="src/components/login-form.tsx:213:16"
                  data-dessn-simple-class="true"
                >
                  <div
                    className="flex items-center"
                    data-dessn-type="div"
                    data-dessn-id="src/components/login-form.tsx:219:18"
                    data-dessn-simple-class="true"
                  >
                    <Label
                      htmlFor="password"
                      data-dessn-type="text"
                      data-dessn-id="src/components/login-form.tsx:225:20"
                      data-dessn-component-name="Label"
                      data-dessn-source="src/components/ui/label.tsx"
                      data-dessn-simple-class="true"
                    >
                      Password
                    </Label>
                    <a
                      href="#"
                      className="ml-auto text-sm underline-offset-4 hover:underline"
                      data-dessn-type="text"
                      data-dessn-id="src/components/login-form.tsx:235:20"
                      data-dessn-simple-class="true"
                    >
                      Forgot your password?
                    </a>
                  </div>
                  <Input
                    id="foo"
                    type="foo"
                    required
                    data-dessn-type="component"
                    data-dessn-id="src/components/login-form.tsx:245:18"
                    data-dessn-component-name="Input"
                    data-dessn-component-props={
                      '[{"name":"accept","type":"string","isOptional":true},{"name":"alt","type":"string","isOptional":true},{"name":"capture","type":"boolean | \\"user\\" | \\"environment\\"","isOptional":true},{"name":"checked","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"height","type":"string | number","isOptional":true},{"name":"list","type":"string","isOptional":true},{"name":"max","type":"string | number","isOptional":true},{"name":"maxLength","type":"number","isOptional":true},{"name":"min","type":"string | number","isOptional":true},{"name":"minLength","type":"number","isOptional":true},{"name":"multiple","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"pattern","type":"string","isOptional":true},{"name":"placeholder","type":"string","isOptional":true},{"name":"readOnly","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"required","type":"boolean","possibleValues":["true","false"],"isOptional":true},{"name":"size","type":"number","isOptional":true},{"name":"src","type":"string","isOptional":true},{"name":"step","type":"string | number","isOptional":true},{"name":"width","type":"string | number","isOptional":true}]'
                    }
                    data-dessn-source="src/components/ui/input.tsx"
                    data-dessn-simple-class="true"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  data-dessn-type="text"
                  data-dessn-id="src/components/login-form.tsx:259:16"
                  data-dessn-component-name="Button"
                  data-dessn-simple-class="true"
                  data-dessn-component-props={
                    '[{"name":"variant","type":"string","possibleValues":["default","destructive","outline","secondary","ghost","link"],"isOptional":true,"defaultValue":"default"},{"name":"size","type":"string","possibleValues":["default","sm","lg","icon"],"isOptional":true,"defaultValue":"default"}]'
                  }
                  data-dessn-source="src/components/ui/button.tsx"
                >
                  Login
                </Button>
              </div>
              <div
                className="text-center text-sm"
                data-dessn-type="div"
                data-dessn-id="src/components/login-form.tsx:274:14"
                data-dessn-simple-class="true"
              >
                Don&apos;t have an account?{" "}
                <a
                  href="#"
                  className="underline underline-offset-4"
                  data-dessn-type="text"
                  data-dessn-id="src/components/login-form.tsx:281:16"
                  data-dessn-simple-class="true"
                >
                  Sign up
                </a>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      <div
        className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4"
        data-dessn-type="div"
        data-dessn-id="src/components/login-form.tsx:295:6"
        data-dessn-simple-class="true"
      >
        By clicking continue, you agree to our{" "}
        <a
          href="#"
          data-dessn-type="text"
          data-dessn-id="src/components/login-form.tsx:302:8"
          data-dessn-simple-class="true"
        >
          Terms of Service
        </a>{" "}
        and{" "}
        <a
          href="#"
          data-dessn-type="text"
          data-dessn-id="src/components/login-form.tsx:311:8"
          data-dessn-simple-class="true"
        >
          Privacy Policy
        </a>
        .
      </div>
    </div>
  );
}
