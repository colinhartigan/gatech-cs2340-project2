import { NavigationContext } from "@django-bridge/react";
import { Anchor, Center, Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useContext, useEffect } from "react";
import { FaArrowRight } from "react-icons/fa6";
import Shell from "../../components/Shell";
import StoryCard from "../../components/StoryCard";

export default function HomeView({ user }) {
    const { navigate } = useContext(NavigationContext);

    useEffect(() => {
        console.log("username");
        console.log(user);
    });

    return (
        <>
            <Shell user={user}>
                <Container size='lg' h='100%'>
                    <Stack gap='xl'>
                        <Stack>
                            <Group justify='space-between'>
                                <Title order={1}>Latest stories</Title>

                                <Anchor
                                    onClick={() => {
                                        navigate("/feed");
                                    }}
                                >
                                    <Center inline>
                                        <Text variant='white' mr={5}>
                                            See more
                                        </Text>
                                        <FaArrowRight size='.75em' />
                                    </Center>
                                </Anchor>
                            </Group>
                            <SimpleGrid cols={{ base: 1, md: 3 }}>
                                <StoryCard />
                                <StoryCard />
                                <StoryCard />
                                <StoryCard />
                                <StoryCard />
                                <StoryCard />
                            </SimpleGrid>
                        </Stack>
                        <Stack>
                            <Group justify='space-between'>
                                <Title order={1}>Your recent stories</Title>

                                <Anchor
                                    onClick={() => {
                                        navigate("/me");
                                    }}
                                >
                                    <Center inline>
                                        <Text variant='white' mr={5}>
                                            See more
                                        </Text>
                                        <FaArrowRight size='.75em' />
                                    </Center>
                                </Anchor>
                            </Group>
                            <SimpleGrid cols={{ base: 1, md: 3 }}>
                                <StoryCard />
                                <StoryCard />
                                <StoryCard />
                            </SimpleGrid>
                        </Stack>
                    </Stack>
                </Container>
            </Shell>
        </>
    );
}
