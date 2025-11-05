import { useState } from "react";
import BottomWarning from "../components/BottomWarning";
import Button from "../components/Button";
import Heading from "../components/Heading";
import InputBox from "../components/InputBox";
import SubHeading from "../components/SubHeading";

const Signin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Add your sign-in logic here (e.g., call API)
    console.log("Email:", email, "Password:", password);
  };

  return (
    <div className="bg-slate-300 h-screen flex justify-center">
      <div className="flex flex-col justify-center">
        <div className="rounded-lg bg-white w-80 text-center p-2 h-max px-4">
          <Heading label={"Sign in"} />
          <SubHeading label={"Enter your credentials to access your account"} />
          <form onSubmit={handleSubmit}>
            <InputBox
              label="Email"
              placeholder="harkirat@gmail.com"
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              value={email}
            />
            <InputBox
              label="Password"
              placeholder="123456"
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              value={password}
            />
            <div className="pt-4">
              <Button label={"Sign in"} type="submit" />
            </div>
          </form>
          <BottomWarning label={"Don't have an account?"} buttonText={"Sign up"} to={"/signup"} />
        </div>
      </div>
    </div>
  );
};

export default Signin;