import { WindowControls } from "#components";
import { techStack } from "#constants/index.js";
import WindowWrapper from "#hoc/WindowWrapper";
import { Check, Flag } from "lucide-react";

const Terminal = () => {
  return (
  <>
  <div id="window-header">
    <WindowControls target="terminal" />
    <h2>Tech Stack</h2>
  </div>

  <div className="techstack">
    <p>
        <span className='font-bold'>@rito % </span>
        show tech stack
    </p>
    <div className="label">
        <p className="w-32">Category</p>
        <p>Technologies</p>
    </div>

    <ul className="content">
        {techStack.map(({ category, items }) => (
            <li key={category} className = "flex items-start gap-4 py-2">
                <Check className="check" size={20} />
                <h3 className="font-semibold text-[#00A154] w-40">{category}</h3>
                <ul className="flex flex-wrap gap-2 text-sm">
                    {items.map((item, i) => (
                        <li key={i} className="inline-block">
                            {item}{i<items.length-1 ? "," : ""}
                        </li>
                    ))}
                </ul>
            </li>
        ))}
    </ul>
    <div className="footnote">
        <p>
            <Check size={20} /> 5 of 5 stack loaded successfully (100%)
        </p>

        <p className="text-black">
            <Flag size={15} fill="black" />
            Render time: 6ms
        </p>
    </div>
    <p>
        <span className='font-bold'>@rito % </span>
    </p>
  </div>
  </>
  );
};

const TerminalWindow = WindowWrapper(Terminal, 'terminal');

export default TerminalWindow;