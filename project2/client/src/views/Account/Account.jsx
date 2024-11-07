import { NavigationContext } from "@django-bridge/react";
import { Button, Checkbox, Container, Stack, Tabs, Text } from "@mantine/core";
import { useContext, useState } from "react";
import { FaExclamation, FaUser } from "react-icons/fa6";
import Shell from "../../components/Shell";

export default function AccountView({ user }) {
    const { navigate } = useContext(NavigationContext);

    const [checked, setChecked] = useState(false);

    function deleteAccount() {
        fetch("/api/account/delete", {
            method: "GET",
        })
            .then((res) => res.json())
            .then((data) => {
                navigate("/logout");
            });
    }

    return (
        <>
            <Shell user={user}>
                <Container size='xl' h='100%' p={0}>
                    <Tabs defaultValue='danger' orientation={{ baseline: "vertical", sm: "horizontal" }}>
                        <Tabs.List>
                            <Tabs.Tab value='info' leftSection={<FaUser />} disabled>
                                Account info
                            </Tabs.Tab>
                            <Tabs.Tab value='danger' leftSection={<FaExclamation />} c='red'>
                                Danger zone
                            </Tabs.Tab>
                        </Tabs.List>

                        <Tabs.Panel value='info'></Tabs.Panel>

                        <Tabs.Panel value='danger'>
                            <Stack gap='lg' w='100%' h='auto' p='lg'>
                                <Stack gap='xs'>
                                    <Text size='xl'>Delete account</Text>
                                    <Checkbox
                                        checked={checked}
                                        onChange={(event) => setChecked(event.currentTarget.checked)}
                                        label='I understand that my account and all of its data will be deleted and cannot be restored'
                                    />
                                    <Button color='red' disabled={!checked} onClick={deleteAccount}>
                                        Delete account
                                    </Button>
                                </Stack>
                            </Stack>
                        </Tabs.Panel>
                    </Tabs>
                </Container>
            </Shell>
        </>
    );
}
