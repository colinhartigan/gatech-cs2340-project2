import { NavigationContext } from "@django-bridge/react";
import {
    AppShell,
    Burger,
    Center,
    Divider,
    Group,
    Menu,
    NavLink,
    Space,
    Title,
    useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useContext } from "react";
import { UserContext } from "../contexts";
import { FaArrowRightFromBracket, FaCircleUser, FaGear, FaMoon, FaSpotify, FaSun } from "react-icons/fa6";
import StoryCreator from "./StoryCreator";

export default function Shell({ user, children }) {
    const { navigate } = useContext(NavigationContext);
    
    const username = useContext(UserContext);
    
    const { setColorScheme, colorScheme } = useMantineColorScheme({
        keepTransitions: true,
    });

    const [menuOpened, { toggle: toggleMenu }] = useDisclosure();
    const [creatorOpened, { open: openCreator, close: closeCreator }] = useDisclosure();

    return (
        <>
            <StoryCreator open={creatorOpened} onClose={closeCreator} />

            <AppShell
                header={{ height: 60 }}
                navbar={{
                    width: 250,
                    breakpoint: "sm",
                    collapsed: { mobile: !menuOpened },
                }}
                padding='md'
            >
                <AppShell.Header>
                    <Group h='100%' p='sm' px='lg'>
                        <Burger opened={menuOpened} onClick={toggleMenu} hiddenFrom='sm' size='sm' />

                        <Center visibleFrom='sm' w='auto' h='auto'>
                            <FaSpotify size='1.5rem' />
                        </Center>
                        <Title order={2}>Spotify wrapped thing</Title>
                    </Group>
                </AppShell.Header>

                <AppShell.Navbar p='md'>
                    <NavLink
                        onClick={() => navigate("/home")}
                        label='Home'
                        active
                        // leftSection={< size="1rem" stroke={1.5} />}
                    />
                    <NavLink
                        onClick={openCreator}
                        label='Create a story'
                        // leftSection={< size="1rem" stroke={1.5} />}
                    />
                    <NavLink
                        onClick={() => navigate("/me")}
                        label='Your stories'
                        // leftSection={< size="1rem" stroke={1.5} />}
                    />
                    <Space style={{ flexGrow: 1 }} />
                    <Divider />
                    <NavLink
                        onClick={() => setColorScheme(colorScheme === "dark" ? "light" : "dark")}
                        label='Toggle theme'
                        leftSection={<>{colorScheme === "light" ? <FaSun size='1rem' /> : <FaMoon size='1rem' />}</>}
                    />
                    <Menu shadow='md' width={200} position='top'>
                        <Menu.Target>
                            <NavLink
                                // onClick={() => navigate("/account")}
                                label={username.user}
                                description='Connected to Spotify'
                                leftSection={<FaCircleUser />}
                                // leftSection={< size="1rem" stroke={1.5} />}
                            />
                        </Menu.Target>
                        <Menu.Dropdown>
                            <Menu.Item leftSection={<FaGear />} onClick={() => navigate("/account")}>
                                Account settings
                            </Menu.Item>
                            <Menu.Item leftSection={<FaArrowRightFromBracket />} onClick={() => navigate("/new-login")} c='red'>
                                Log out
                            </Menu.Item>
                        </Menu.Dropdown>
                    </Menu>
                </AppShell.Navbar>

                <AppShell.Main>{children}</AppShell.Main>
            </AppShell>
        </>
    );
}
