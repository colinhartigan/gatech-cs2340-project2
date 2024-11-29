import { NavigationContext } from "@django-bridge/react";
import { Anchor, Button, Card, Group, Image, Modal, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useContext } from "react";

export default function StoryCard({ deletable = false, data }) {
    const { navigate } = useContext(NavigationContext);

    const [confirmOpened, { open: onConfirmOpen, close, toggle }] = useDisclosure();

    function confirm() {
        // delete story
        fetch(`/api/story/delete/${data.id}`, {
            method: "GET",
        })
            .then((res) => res.json())
            .then(() => {
                navigate("/me");
            });
        close();
    }

    return (
        <>
            <Modal opened={confirmOpened} onClose={close} title='Delete story' size='sm' withCloseButton={false}>
                <Stack gap='md'>
                    <Text>Are you sure you want to delete this story? This action cannot be undone.</Text>
                    <Group w='100%' justify='end'>
                        <Button onClick={close}>Cancel</Button>
                        <Button onClick={confirm} color='red'>
                            Delete
                        </Button>
                    </Group>
                </Stack>
            </Modal>
            <Card shadow='sm' padding='lg' radius='md' withBorder>
                <Anchor
                    underline='never'
                    onClick={() => {
                        navigate(`/play/${data.id}`);
                    }}
                >
                    <Card.Section>
                        <Image src={data.album_cover} height={160} alt='???' />
                    </Card.Section>

                    <Stack justify='start' mt='md' h='auto' gap='sm'>
                        <Text size='xl' fw={500} lh='1.2em'>
                            {data.user_name}'s {data.time_period} wrapped
                        </Text>
                        <Text size='sm' c='dimmed'>
                            {data.top_artists.map((artist, index) =>
                                index < data.top_artists.length - 1 ? artist + ", " : artist
                            )}
                        </Text>
                        <Group
                        // style={{
                        //     flexGrow: 1,
                        // }}
                        >
                            <Stack style={{ flexGrow: 1 }} c='dimmed' mt='sm' gap={0} justify='end'>
                                <Text size='xs'>
                                    {data.start_date}-{data.end_date}
                                </Text>
                                <Text size='xs'>created on {data.created_at}</Text>
                            </Stack>
                            {deletable && (
                                <Anchor
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onConfirmOpen();
                                    }}
                                >
                                    <Text size='xs' c='red' mt='md'>
                                        Delete
                                    </Text>
                                </Anchor>
                            )}
                        </Group>
                    </Stack>
                </Anchor>
            </Card>
        </>
    );
}
