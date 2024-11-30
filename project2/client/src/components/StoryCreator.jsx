import { NavigationContext } from "@django-bridge/react";
import { Button, Group, Modal, SegmentedControl, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useContext, useState } from "react";

export default function StoryCreator({ open, onClose }) {
    const { navigate } = useContext(NavigationContext);

    const form = useForm({
        mode: "controlled",
        initialValues: {
            timePeriod: "short_term",
        },
    });

    const [loading, setLoading] = useState(false);

    return (
        <>
            <Modal opened={open} onClose={onClose} title='Create a story' centered>
                <form
                    onSubmit={form.onSubmit((values) => {
                        setLoading(true);
                        console.log(values);
                        fetch("/api/story/create", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify(values),
                        })
                            .then((res) => res.json())
                            .then((data) => {
                                console.log(data);
                                // then redirect to player with the returned ID
                                navigate(`/play/${data.story_id}`);
                            });
                    })}
                >
                    <Stack>
                        <Text>
                            Create a wrapped story to see your listening history over the past year, 6 months, or month.
                        </Text>

                        <SegmentedControl
                            hiddenFrom='xs'
                            onChange={(value) => {
                                form.setFieldValue("timePeriod", value);
                            }}
                            value={form.values.timePeriod}
                            data={[
                                { value: "long_term", label: "Past year" },
                                { value: "medium_term", label: "Past 6 months" },
                                { value: "short_term", label: "Past month" },
                            ]}
                            size='lg'
                            orientation='vertical'
                            w='100%'
                        />

                        {/* desktop */}
                        <SegmentedControl
                            visibleFrom='xs'
                            onChange={(value) => {
                                form.setFieldValue("timePeriod", value);
                            }}
                            value={form.values.timePeriod}
                            data={[
                                { value: "long_term", label: "Past year" },
                                { value: "medium_term", label: "Past 6 months" },
                                { value: "short_term", label: "Past month" },
                            ]}
                            size='lg'
                        />

                        <Group justify='center' mt='md' w='100%'>
                            <Button type='submit' w='100%' size='lg' loading={loading}>
                                Go
                            </Button>
                        </Group>
                    </Stack>
                </form>
            </Modal>
        </>
    );
}
