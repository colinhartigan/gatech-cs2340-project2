import { NavigationContext } from "@django-bridge/react";
import { Button, Center, Group, Stack, Title } from "@mantine/core";
import { useContext } from "react";
import { FaSpotify } from "react-icons/fa6";

export default function LandingView({}) {
    const { navigate } = useContext(NavigationContext);

    return (
        <>
            <Center w='100vw' h='100vh' p='xl'>
                <Stack gap='lg'>
                    <Group gap='sm'>
                        <FaSpotify size='2rem' />
                        <Title order={1}>Spotify wrapped thing</Title>
                    </Group>
                    <Button
                        variant='gradient'
                        size='md'
                        onClick={() => navigate("/spotify-connect")}
                        gradient={{ from: "green.5", to: "green.6", deg: 90 }}
                    >
                        Log in with Spotify
                    </Button>
                </Stack>
            </Center>
        </>
    );
}
