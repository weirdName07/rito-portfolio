import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { navIcons, navLinks } from "#constants";
import useWindowStore from "#store/window";

const Navbar = () => {
    const { openWindow } = useWindowStore();
    const [now, setNow] = useState(dayjs());

    useEffect(() => {
        const id = setInterval(() => setNow(dayjs()), 1000);
        return () => clearInterval(id);
    }, []);

    return (
        <nav>
            <div>
                <img src="/images/logo.svg" alt="Apple Icon" />
                <p className="font-bold">Rito's Portfolio</p>

                <ul>
                    {navLinks.map(({id, name, type}) => (
                        <li key={id} onClick={() => openWindow(type)}>
                            <p>{name}</p>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <ul>
                    {navIcons.map(({id, img}) =>(
                        <li key={id}>
                            <img src={img} className="icon-hover" alt={`icon-${id}`} />
                        </li>
                    ))}
                </ul>

                <time>{now.format("ddd MMM D h:mm A")}</time>
            </div>
        </nav>
    );
};

export default Navbar;