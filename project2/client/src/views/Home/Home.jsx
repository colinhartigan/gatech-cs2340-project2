import { Container, SimpleGrid, Stack, Title } from "@mantine/core";
import Shell from "../../components/Shell";
import StoryCard from "../../components/StoryCard";

export default function HomeView({ user }) {
    return (
        <>
            <Shell>
                <Container size='lg' h='100%'>
                    <Stack>
                        <Title order={1}>Latest stories</Title>
                        <SimpleGrid cols={{ base: 1, md: 3 }}>
                            <StoryCard />
                            <StoryCard />
                            <StoryCard />
                            <StoryCard />
                            <StoryCard />
                            <StoryCard />
                        </SimpleGrid>
                    </Stack>
                </Container>
            </Shell>
        </>
    );
}
